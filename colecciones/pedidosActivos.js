// pedidosActivos.js - Parte III: Colección de pedidos activos

use('ecommerce');

print("=== PARTE III - DISEÑO DE COLECCIÓN PEDIDOS ACTIVOS ===\n");

// Primero, crear datos de ejemplo para pedidos si no existen
if (db.pedidos.countDocuments() === 0) {
    print("📦 Creando datos de ejemplo para pedidos...");
    
    // Obtener algunos IDs de clientes existentes
    const clientes = db.clientes.find().limit(15).toArray();
    const pedidosEjemplo = [];
    
    const estados = ["pendiente", "enviado", "entregado", "cancelado"];
    const productos = [
        "Laptop HP", "Mouse Logitech", "Teclado Mecánico", "Monitor Samsung", 
        "Smartphone", "Tablet", "Auriculares", "Cámara Digital", "Impresora",
        "Disco Duro", "Memoria USB", "Router WiFi"
    ];
    
    for (let i = 0; i < 40; i++) {
        const cliente = clientes[Math.floor(Math.random() * clientes.length)];
        const fechaPedido = new Date();
        fechaPedido.setDate(fechaPedido.getDate() - Math.floor(Math.random() * 45)); // Últimos 45 días
        
        const numeroProductos = Math.floor(Math.random() * 3) + 1;
        const productosDelPedido = [];
        let total = 0;
        
        for (let j = 0; j < numeroProductos; j++) {
            const producto = productos[Math.floor(Math.random() * productos.length)];
            const cantidad = Math.floor(Math.random() * 3) + 1;
            const precio = Math.floor(Math.random() * 500) + 50;
            const subtotal = cantidad * precio;
            total += subtotal;
            
            productosDelPedido.push({
                nombre: producto,
                cantidad: cantidad,
                precio: precio,
                subtotal: subtotal
            });
        }
        
        // Crear más pedidos pendientes y enviados (activos)
        let estadoSeleccionado;
        if (i < 15) {
            // Primeros 15 pedidos: más probabilidad de estar activos
            estadoSeleccionado = Math.random() < 0.7 ? 
                (Math.random() < 0.5 ? "pendiente" : "enviado") : 
                estados[Math.floor(Math.random() * estados.length)];
        } else {
            // Resto: distribución normal
            estadoSeleccionado = estados[Math.floor(Math.random() * estados.length)];
        }
        
        pedidosEjemplo.push({
            numeroPedido: `ORD-${String(i + 1001).padStart(4, '0')}`,
            clienteId: cliente._id,
            clienteNombre: cliente.nombre,
            clienteEmail: cliente.email,
            fechaPedido: fechaPedido,
            estado: estadoSeleccionado,
            productos: productosDelPedido,
            total: total,
            direccionEnvio: {
                calle: `Av. Comercio ${Math.floor(Math.random() * 999) + 100}`,
                ciudad: cliente.pais === "México" ? "Ciudad de México" : 
                       cliente.pais === "España" ? "Madrid" :
                       cliente.pais === "Colombia" ? "Bogotá" :
                       cliente.pais === "Argentina" ? "Buenos Aires" :
                       cliente.pais === "Chile" ? "Santiago" : "Lima",
                codigoPostal: String(Math.floor(Math.random() * 99999) + 10000),
                pais: cliente.pais
            },
            fechaEstimadaEntrega: new Date(fechaPedido.getTime() + (Math.floor(Math.random() * 7) + 3) * 24 * 60 * 60 * 1000),
            metodoPago: Math.random() < 0.6 ? "tarjeta_credito" : "paypal",
            notas: Math.random() < 0.3 ? "Entrega urgente" : null
        });
    }
    
    db.pedidos.insertMany(pedidosEjemplo);
    print(`✅ ${pedidosEjemplo.length} pedidos de ejemplo creados.`);
    
    // Mostrar distribución por estado
    const distribucion = db.pedidos.aggregate([
        { $group: { _id: "$estado", count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
    ]).toArray();
    
    print("📊 Distribución por estado:");
    distribucion.forEach(item => {
        print(`   ${item._id}: ${item.count} pedidos`);
    });
    
} else {
    print("✅ Ya existen datos de pedidos.");
}

print("\n" + "=".repeat(80));

// DISEÑO DE LA COLECCIÓN PEDIDOS ACTIVOS
print("\n🎯 DISEÑANDO COLECCIÓN 'pedidosActivos'");
print("Criterios: estado = 'pendiente' OR estado = 'enviado'\n");

// Eliminar vista si existe para poder recrearla
try {
    db.pedidosActivos.drop();
    print("📝 Vista anterior eliminada.");
} catch (e) {
    print("📝 No existía vista anterior.");
}

// CREAR LA VISTA pedidosActivos
print("\n🔨 Creando vista 'pedidosActivos'...");

db.createView(
    "pedidosActivos",           // Nombre de la vista
    "pedidos",                  // Colección base
    [                          // Pipeline de agregación
        // 1. FILTRAR: Solo pedidos pendientes o enviados
        {
            $match: {
                estado: { $in: ["pendiente", "enviado"] }
            }
        },
        
        // 2. ENRIQUECER: Agregar campos calculados útiles
        {
            $addFields: {
                // Días transcurridos desde la orden
                diasDesdeOrden: {
                    $ceil: {
                        $divide: [
                            { $subtract: [new Date(), "$fechaPedido"] },
                            1000 * 60 * 60 * 24  // Milisegundos por día
                        ]
                    }
                },
                
                // Días restantes para entrega (puede ser negativo = retraso)
                diasParaEntrega: {
                    $ceil: {
                        $divide: [
                            { $subtract: ["$fechaEstimadaEntrega", new Date()] },
                            1000 * 60 * 60 * 24
                        ]
                    }
                },
                
                // Prioridad basada en estado y tiempo
                prioridad: {
                    $switch: {
                        branches: [
                            // CRÍTICO: Enviados con menos de 1 día para entrega
                            { 
                                case: { 
                                    $and: [
                                        { $eq: ["$estado", "enviado"] },
                                        { 
                                            $lt: [
                                                { $subtract: ["$fechaEstimadaEntrega", new Date()] }, 
                                                1 * 24 * 60 * 60 * 1000  // 1 día en ms
                                            ] 
                                        }
                                    ]
                                }, 
                                then: "CRÍTICO" 
                            },
                            
                            // ALTA: Todos los enviados
                            { case: { $eq: ["$estado", "enviado"] }, then: "ALTA" },
                            
                            // ALTA: Pendientes con alto valor (>$800)
                            { 
                                case: { 
                                    $and: [
                                        { $eq: ["$estado", "pendiente"] },
                                        { $gte: ["$total", 800] }
                                    ]
                                }, 
                                then: "ALTA" 
                            },
                            
                            // MEDIA: Pendientes normales
                            { case: { $eq: ["$estado", "pendiente"] }, then: "MEDIA" }
                        ],
                        default: "BAJA"
                    }
                },
                
                // Estado detallado para mejor seguimiento
                estadoDetallado: {
                    $switch: {
                        branches: [
                            { 
                                case: {
                                    $and: [
                                        { $eq: ["$estado", "pendiente"] },
                                        { $lte: ["$diasDesdeOrden", 1] }
                                    ]
                                },
                                then: "Recién creado"
                            },
                            {
                                case: {
                                    $and: [
                                        { $eq: ["$estado", "pendiente"] },
                                        { $gt: ["$diasDesdeOrden", 3] }
                                    ]
                                },
                                then: "Pendiente - Revisar"
                            },
                            { case: { $eq: ["$estado", "pendiente"] }, then: "En procesamiento" },
                            {
                                case: {
                                    $and: [
                                        { $eq: ["$estado", "enviado"] },
                                        { $lt: ["$diasParaEntrega", 0] }
                                    ]
                                },
                                then: "Enviado - CON RETRASO"
                            },
                            { case: { $eq: ["$estado", "enviado"] }, then: "En tránsito" }
                        ],
                        default: "Estado desconocido"
                    }
                },
                
                // Categoría de valor para análisis
                categoriaValor: {
                    $switch: {
                        branches: [
                            { case: { $gte: ["$total", 1000] }, then: "Premium" },
                            { case: { $gte: ["$total", 500] }, then: "Alto" },
                            { case: { $gte: ["$total", 200] }, then: "Medio" }
                        ],
                        default: "Básico"
                    }
                }
            }
        },
        
        // 3. ORDENAR: Por prioridad y fecha
        {
            $sort: { 
                prioridad: 1,          // CRÍTICO, ALTA, MEDIA, BAJA
                diasParaEntrega: 1,    // Más urgentes primero
                fechaPedido: 1         // Más antiguos primero
            }
        }
    ]
);

print("✅ Vista 'pedidosActivos' creada exitosamente!");

print("\n" + "=".repeat(80));

// CONSULTAR Y ANALIZAR LA VISTA
print("\n📋 CONSULTANDO PEDIDOS ACTIVOS:");

const totalActivos = db.pedidosActivos.countDocuments();
const totalPedidos = db.pedidos.countDocuments();
const porcentajeActivos = ((totalActivos / totalPedidos) * 100).toFixed(1);

print(`📊 Total pedidos activos: ${totalActivos}/${totalPedidos} (${porcentajeActivos}%)`);

// Mostrar algunos pedidos activos
print("\n🔍 MUESTRA DE PEDIDOS ACTIVOS:");
print("=".repeat(100));

db.pedidosActivos.find().limit(10).forEach((pedido, index) => {
    const prioridadIcon = {
        "CRÍTICO": "🔴",
        "ALTA": "🟠", 
        "MEDIA": "🟡",
        "BAJA": "🟢"
    };
    
    const estadoIcon = pedido.estado === "pendiente" ? "⏳" : "🚚";
    
    print(`${index + 1}. ${estadoIcon} ${pedido.numeroPedido} - ${prioridadIcon[pedido.prioridad]} ${pedido.prioridad}`);
    print(`   👤 ${pedido.clienteNombre} (${pedido.clienteEmail})`);
    print(`   📅 Pedido: ${pedido.fechaPedido.toISOString().split('T')[0]} (${pedido.diasDesdeOrden} días)`);
    print(`   🎯 ${pedido.estadoDetallado}`);
    print(`   💰 Total: $${pedido.total} (${pedido.categoriaValor})`);
    print(`   📍 ${pedido.direccionEnvio.ciudad}, ${pedido.direccionEnvio.pais}`);
    
    if (pedido.estado === "enviado") {
        const entregaInfo = pedido.diasParaEntrega > 0 
            ? `${pedido.diasParaEntrega} días restantes`
            : `⚠️ RETRASO: ${Math.abs(pedido.diasParaEntrega)} días`;
        print(`   📦 Entrega: ${pedido.fechaEstimadaEntrega.toISOString().split('T')[0]} (${entregaInfo})`);
    }
    
    print(`   🛍️ Productos: ${pedido.productos.length} items`);
    print("-".repeat(100));
});

// ANÁLISIS ESTADÍSTICO DETALLADO
print("\n📊 ANÁLISIS ESTADÍSTICO DETALLADO:");

// Por estado
print("\n1️⃣ Distribución por estado:");
db.pedidosActivos.aggregate([
    {
        $group: {
            _id: "$estado",
            cantidad: { $sum: 1 },
            ventaTotal: { $sum: "$total" },
            ventaPromedio: { $avg: "$total" },
            tiempoPromedioOrden: { $avg: "$diasDesdeOrden" }
        }
    },
    { $sort: { _id: 1 } }
]).forEach(grupo => {
    const icon = grupo._id === "pendiente" ? "⏳" : "🚚";
    print(`${icon} ${grupo._id.toUpperCase()}:`);
    print(`   📦 ${grupo.cantidad} pedidos`);
    print(`   💰 $${grupo.ventaTotal.toFixed(2)} total ($${grupo.ventaPromedio.toFixed(2)} promedio)`);
    print(`   ⏱️ ${grupo.tiempoPromedioOrden.toFixed(1)} días promedio desde orden`);
});

// Por prioridad
print("\n2️⃣ Distribución por prioridad:");
db.pedidosActivos.aggregate([
    {
        $group: {
            _id: "$prioridad",
            cantidad: { $sum: 1 },
            ventaPromedio: { $avg: "$total" }
        }
    }
]).forEach(grupo => {
    const icon = {
        "CRÍTICO": "🔴", "ALTA": "🟠", "MEDIA": "🟡", "BAJA": "🟢"
    }[grupo._id] || "⚪";
    print(`${icon} ${grupo._id}: ${grupo.cantidad} pedidos (Promedio: $${grupo.ventaPromedio.toFixed(2)})`);
});

// Por categoría de valor
print("\n3️⃣ Distribución por categoría de valor:");
db.pedidosActivos.aggregate([
    {
        $group: {
            _id: "$categoriaValor",
            cantidad: { $sum: 1 },
            ventaTotal: { $sum: "$total" }
        }
    },
    { $sort: { ventaTotal: -1 } }
]).forEach(grupo => {
    const icon = {
        "Premium": "💎", "Alto": "⭐", "Medio": "📊", "Básico": "📋"
    }[grupo._id] || "📋";
    print(`${icon} ${grupo._id}: ${grupo.cantidad} pedidos ($${grupo.ventaTotal} total)`);
});

// Análisis geográfico
print("\n4️⃣ Distribución geográfica:");
db.pedidosActivos.aggregate([
    {
        $group: {
            _id: "$direccionEnvio.pais",
            pedidosActivos: { $sum: 1 },
            ventaTotal: { $sum: "$total" }
        }
    },
    { $sort: { pedidosActivos: -1 } }
]).forEach(pais => {
    print(`🌍 ${pais._id}: ${pais.pedidosActivos} pedidos activos ($${pais.ventaTotal})`);
});

// Alertas críticas
print("\n🚨 ALERTAS Y SITUACIONES CRÍTICAS:");

const pedidosCriticos = db.pedidosActivos.find({ prioridad: "CRÍTICO" }).toArray();
const pedidosConRetraso = db.pedidosActivos.find({ 
    estado: "enviado", 
    diasParaEntrega: { $lt: 0 } 
}).toArray();
const pedidosPendientesLargos = db.pedidosActivos.find({ 
    estado: "pendiente", 
    diasDesdeOrden: { $gte: 5 } 
}).toArray();

print(`🔴 Pedidos CRÍTICOS: ${pedidosCriticos.length}`);
print(`⚠️ Pedidos con RETRASO: ${pedidosConRetraso.length}`);
print(`📅 Pendientes >5 días: ${pedidosPendientesLargos.length}`);

if (pedidosConRetraso.length > 0) {
    print("\n📋 Pedidos con retraso en entrega:");
    pedidosConRetraso.forEach(pedido => {
        print(`   • ${pedido.numeroPedido}: ${Math.abs(pedido.diasParaEntrega)} días de retraso`);
    });
}

print("\n" + "=".repeat(80));

// QUERIES ÚTILES PARA OPERACIONES
print("\n💡 QUERIES ÚTILES PARA OPERACIONES:");

print(`
📝 CONSULTAS RECOMENDADAS:

1. Pedidos que requieren atención inmediata:
   db.pedidosActivos.find({ prioridad: "CRÍTICO" })

2. Pedidos pendientes por más de 3 días:
   db.pedidosActivos.find({ 
     estado: "pendiente", 
     diasDesdeOrden: { \\$gte: 3 } 
   })

3. Pedidos enviados próximos a vencer:
   db.pedidosActivos.find({ 
     estado: "enviado", 
     diasParaEntrega: { \\$lte: 2, \\$gt: 0 } 
   })

4. Resumen diario para gerencia:
   db.pedidosActivos.aggregate([
     { \\$group: { 
       _id: "\\$estado", 
       count: { \\$sum: 1 }, 
       sales: { \\$sum: "\\$total" } 
     }}
   ])
`);

print("\n✅ DISEÑO DE COLECCIÓN PEDIDOS ACTIVOS COMPLETADO");
print("🎯 La vista se actualiza automáticamente con cada consulta");
print("📊 Incluye análisis de prioridad, tiempo y valor");
print("⚡ Optimizada para operaciones logísticas diarias");

print("\n=== FIN PARTE III - PEDIDOS ACTIVOS ===");