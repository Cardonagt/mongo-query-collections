// clientesVIP.js - Parte III: Colección dinámica de clientes VIP

use('ecommerce');

print("=== PARTE III - COLECCIÓN CLIENTES VIP ===\n");

// 1. Definición de la colección dinámica clientesVIP
// Clientes cuyo promedio de compras sea mayor a 500

print("1. Creando vista dinámica 'clientesVIP'...");

// Eliminar vista si existe (para poder recrearla)
try {
    db.clientesVIP.drop();
    print("Vista anterior eliminada.");
} catch (e) {
    print("No existía vista anterior.");
}

// Crear la vista dinámica
db.createView(
    "clientesVIP",
    "clientes",
    [
        {
            $addFields: {
                promedioCompras: { $avg: "$compras" },
                totalCompras: { $sum: "$compras" },
                numeroCompras: { $size: "$compras" }
            }
        },
        {
            $match: {
                promedioCompras: { $gt: 500 }
            }
        },
        {
            $sort: { promedioCompras: -1 }
        },
        {
            $project: {
                nombre: 1,
                edad: 1,
                pais: 1,
                email: 1,
                fechaRegistro: 1,
                promedioCompras: { $round: ["$promedioCompras", 2] },
                totalCompras: 1,
                numeroCompras: 1,
                nivelVIP: {
                    $switch: {
                        branches: [
                            { case: { $gte: ["$promedioCompras", 1000] }, then: "Platinum" },
                            { case: { $gte: ["$promedioCompras", 750] }, then: "Gold" },
                            { case: { $gte: ["$promedioCompras", 500] }, then: "Silver" }
                        ],
                        default: "Regular"
                    }
                }
            }
        }
    ]
);

print("✅ Vista 'clientesVIP' creada exitosamente.");

print("\n2. Consultando clientes VIP:");
print("Query: db.clientesVIP.find()");

const clientesVIP = db.clientesVIP.find();
print("\n📋 CLIENTES VIP (Promedio > $500):");
print("=".repeat(80));

clientesVIP.forEach(cliente => {
    print(`👤 ${cliente.nombre}`);
    print(`   📧 ${cliente.email}`);
    print(`   🌍 ${cliente.pais}, ${cliente.edad} años`);
    print(`   💰 Promedio: $${cliente.promedioCompras} | Total: $${cliente.totalCompras}`);
    print(`   🛍️  Compras realizadas: ${cliente.numeroCompras}`);
    print(`   ⭐ Nivel VIP: ${cliente.nivelVIP}`);
    print(`   📅 Cliente desde: ${cliente.fechaRegistro.toISOString().split('T')[0]}`);
    print("-".repeat(80));
});

// Estadísticas de clientes VIP
print("\n3. Estadísticas de clientes VIP:");
const statsVIP = db.clientesVIP.aggregate([
    {
        $group: {
            _id: null,
            totalClientesVIP: { $sum: 1 },
            promedioGeneral: { $avg: "$promedioCompras" },
            totalVentasVIP: { $sum: "$totalCompras" },
            promedioEdad: { $avg: "$edad" }
        }
    }
]).next();

const totalClientes = db.clientes.countDocuments();
const porcentajeVIP = ((statsVIP.totalClientesVIP / totalClientes) * 100).toFixed(2);

print(`📊 Total de clientes VIP: ${statsVIP.totalClientesVIP}/${totalClientes} (${porcentajeVIP}%)`);
print(`💰 Promedio de compras VIP: $${statsVIP.promedioGeneral.toFixed(2)}`);
print(`💵 Total de ventas VIP: $${statsVIP.totalVentasVIP}`);
print(`👥 Edad promedio VIP: ${statsVIP.promedioEdad.toFixed(1)} años`);

// Distribución por nivel VIP
print("\n4. Distribución por nivel VIP:");
const distribucionNivel = db.clientesVIP.aggregate([
    {
        $group: {
            _id: "$nivelVIP",
            cantidad: { $sum: 1 },
            promedioCompras: { $avg: "$promedioCompras" }
        }
    },
    {
        $sort: { promedioCompras: -1 }
    }
]);

distribucionNivel.forEach(nivel => {
    print(`⭐ ${nivel._id}: ${nivel.cantidad} clientes (Promedio: $${nivel.promedioCompras.toFixed(2)})`);
});

// Distribución por país de clientes VIP
print("\n5. Clientes VIP por país:");
const vipPorPais = db.clientesVIP.aggregate([
    {
        $group: {
            _id: "$pais",
            cantidad: { $sum: 1 },
            ventasPromedio: { $avg: "$totalCompras" }
        }
    },
    {
        $sort: { cantidad: -1 }
    }
]);

vipPorPais.forEach(pais => {
    print(`🌍 ${pais._id}: ${pais.cantidad} clientes VIP (Ventas promedio: $${pais.ventasPromedio.toFixed(2)})`);
});

print("\n=== ANÁLISIS: ¿Conviene materializar esta vista? ===");

print("\n🤔 CONSIDERACIONES PARA MATERIALIZACIÓN:");
print("✅ PROS de materializar:");
print("   • Acceso más rápido para reportes de marketing");
print("   • Reducción de carga computacional en consultas frecuentes");
print("   • Mejor rendimiento para dashboards gerenciales");
print("   • Permite crear índices específicos sobre datos VIP");

print("\n❌ CONTRAS de materializar:");
print("   • Datos pueden quedar desactualizados");
print("   • Requiere procesos de actualización periódica");
print("   • Consume espacio adicional de almacenamiento");
print("   • Complejidad adicional en el mantenimiento");

print("\n💡 RECOMENDACIÓN:");
if (statsVIP.totalClientesVIP <= 50 && totalClientes <= 1000) {
    print("   🟢 NO MATERIALIZAR - Dataset pequeño, vista dinámica es eficiente");
    print("   📈 Con pocos clientes, el recálculo en tiempo real es rápido");
} else {
    print("   🟡 CONSIDERAR MATERIALIZACIÓN si:");
    print("   📊 Se consulta más de 10 veces por hora");
    print("   🎯 Se usa en reportes críticos de tiempo real");
    print("   💼 El equipo de marketing la necesita constantemente");
}

print("\n=== FIN CLIENTES VIP ===");