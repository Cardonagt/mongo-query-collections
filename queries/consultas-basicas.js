// consultas-basicas.js - Parte II del examen

// Usar la base de datos ecommerce
use('ecommerce');

print("=== PARTE II - CONSULTAS BÁSICAS ===\n");

// a) Query para obtener todos los clientes de México con edad mayor a 25
print("a) Clientes de México con edad mayor a 25:");
print("Query: db.clientes.find({ pais: 'México', edad: { $gt: 25 } })");

const clientesMexicoMayores25 = db.clientes.find({ 
    pais: "México", 
    edad: { $gt: 25 } 
});

print("Resultados:");
clientesMexicoMayores25.forEach(cliente => {
    print(`- ${cliente.nombre}, ${cliente.edad} años, Promedio compras: ${(cliente.compras.reduce((a, b) => a + b, 0) / cliente.compras.length).toFixed(2)}`);
});

print(`\nTotal encontrados: ${db.clientes.countDocuments({ pais: "México", edad: { $gt: 25 } })}`);

print("\n" + "=".repeat(60) + "\n");

// b) Query que proyecte el nombre y el promedio de compras
print("b) Nombre y promedio de compras de todos los clientes:");
print("Query usando aggregation pipeline:");

const queryPromedio = [
    {
        $project: {
            nombre: 1,
            promedioCompras: { 
                $round: [
                    { $avg: "$compras" }, 
                    2
                ] 
            },
            totalCompras: { $sum: "$compras" },
            numeroCompras: { $size: "$compras" }
        }
    },
    {
        $sort: { promedioCompras: -1 }
    }
];

print("Pipeline de agregación:");
printjson(queryPromedio);

print("\nResultados:");
const resultadosPromedio = db.clientes.aggregate(queryPromedio);

resultadosPromedio.forEach(cliente => {
    print(`- ${cliente.nombre}: Promedio $${cliente.promedioCompras} (Total: $${cliente.totalCompras}, Compras: ${cliente.numeroCompras})`);
});

print("\n" + "=".repeat(60) + "\n");

// Versión alternativa usando projection simple (menos recomendada pero funciona)
print("Versión alternativa con find() y projection:");
print("Query: db.clientes.find({}, { nombre: 1, compras: 1, _id: 0 })");

print("Procesamiento manual del promedio:");
db.clientes.find({}, { nombre: 1, compras: 1, _id: 0 }).forEach(cliente => {
    const promedio = cliente.compras.reduce((a, b) => a + b, 0) / cliente.compras.length;
    print(`- ${cliente.nombre}: Promedio $${promedio.toFixed(2)}`);
});

print("\n=== FIN PARTE II ===");

// Estadísticas adicionales para el video
print("\n=== ESTADÍSTICAS GENERALES ===");
print(`Total de clientes: ${db.clientes.countDocuments()}`);
print(`Clientes por país:`);

const clientesPorPais = db.clientes.aggregate([
    {
        $group: {
            _id: "$pais",
            cantidad: { $sum: 1 },
            edadPromedio: { $avg: "$edad" }
        }
    },
    {
        $sort: { cantidad: -1 }
    }
]);

clientesPorPais.forEach(pais => {
    print(`- ${pais._id}: ${pais.cantidad} clientes (Edad promedio: ${pais.edadPromedio.toFixed(1)} años)`);
});