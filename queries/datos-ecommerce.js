// Cambiar a la base de datos ecommerce (la crea si no existe)
use ecommerce;

// Crear la colección clientes si no existe
if (!db.getCollectionNames().includes("clientes")) {
  db.createCollection("clientes");
  print("Colección 'clientes' creada.");
} else {
  print("Colección 'clientes' ya existe.");
}

// Insertar 20 documentos de ejemplo en la colección clientes
db.clientes.insertMany([
  {
    "nombre": "Ana García",
    "edad": 28,
    "pais": "México",
    "compras": [120, 340, 560],
    "email": "ana.garcia@email.com",
    "fechaRegistro": new Date("2023-01-15")
  },
  {
    "nombre": "Carlos López",
    "edad": 35,
    "pais": "España",
    "compras": [200, 450, 780, 320],
    "email": "carlos.lopez@email.com",
    "fechaRegistro": new Date("2023-02-20")
  },
  {
    "nombre": "María Rodríguez",
    "edad": 42,
    "pais": "México",
    "compras": [150, 600, 890, 1200, 300],
    "email": "maria.rodriguez@email.com",
    "fechaRegistro": new Date("2023-03-10")
  },
  {
    "nombre": "José Martínez",
    "edad": 29,
    "pais": "Argentina",
    "compras": [80, 250, 400],
    "email": "jose.martinez@email.com",
    "fechaRegistro": new Date("2023-04-05")
  },
  {
    "nombre": "Laura Sánchez",
    "edad": 31,
    "pais": "Colombia",
    "compras": [300, 700, 950, 1100],
    "email": "laura.sanchez@email.com",
    "fechaRegistro": new Date("2023-05-12")
  },
  {
    "nombre": "Miguel Torres",
    "edad": 26,
    "pais": "México",
    "compras": [180, 420, 680],
    "email": "miguel.torres@email.com",
    "fechaRegistro": new Date("2023-06-08")
  },
  {
    "nombre": "Patricia Morales",
    "edad": 38,
    "pais": "Chile",
    "compras": [220, 380, 650, 800, 1000],
    "email": "patricia.morales@email.com",
    "fechaRegistro": new Date("2023-07-22")
  },
  {
    "nombre": "Roberto Jiménez",
    "edad": 33,
    "pais": "Perú",
    "compras": [160, 290, 520, 750],
    "email": "roberto.jimenez@email.com",
    "fechaRegistro": new Date("2023-08-14")
  },
  {
    "nombre": "Carmen Ruiz",
    "edad": 27,
    "pais": "México",
    "compras": [240, 480, 720, 960],
    "email": "carmen.ruiz@email.com",
    "fechaRegistro": new Date("2023-09-03")
  },
  {
    "nombre": "David Herrera",
    "edad": 41,
    "pais": "España",
    "compras": [350, 600, 850, 1200, 1500],
    "email": "david.herrera@email.com",
    "fechaRegistro": new Date("2023-10-17")
  },
  {
    "nombre": "Elena Vargas",
    "edad": 30,
    "pais": "México",
    "compras": [190, 320, 480],
    "email": "elena.vargas@email.com",
    "fechaRegistro": new Date("2023-11-25")
  },
  {
    "nombre": "Fernando Castro",
    "edad": 36,
    "pais": "Colombia",
    "compras": [280, 520, 760, 1000],
    "email": "fernando.castro@email.com",
    "fechaRegistro": new Date("2023-12-12")
  },
  {
    "nombre": "Gabriela Mendoza",
    "edad": 24,
    "pais": "Argentina",
    "compras": [140, 280, 420],
    "email": "gabriela.mendoza@email.com",
    "fechaRegistro": new Date("2024-01-08")
  },
  {
    "nombre": "Hugo Delgado",
    "edad": 45,
    "pais": "México",
    "compras": [400, 800, 1200, 1600],
    "email": "hugo.delgado@email.com",
    "fechaRegistro": new Date("2024-02-14")
  },
  {
    "nombre": "Isabel Navarro",
    "edad": 32,
    "pais": "Chile",
    "compras": [210, 450, 690],
    "email": "isabel.navarro@email.com",
    "fechaRegistro": new Date("2024-03-20")
  },
  {
    "nombre": "Javier Ramírez",
    "edad": 39,
    "pais": "España",
    "compras": [320, 640, 960, 1280, 1600],
    "email": "javier.ramirez@email.com",
    "fechaRegistro": new Date("2024-04-07")
  },
  {
    "nombre": "Karla Silva",
    "edad": 25,
    "pais": "México",
    "compras": [170, 340, 510],
    "email": "karla.silva@email.com",
    "fechaRegistro": new Date("2024-05-19")
  },
  {
    "nombre": "Luis Fernández",
    "edad": 34,
    "pais": "Perú",
    "compras": [250, 500, 750, 1000],
    "email": "luis.fernandez@email.com",
    "fechaRegistro": new Date("2024-06-11")
  },
  {
    "nombre": "Mónica Guerrero",
    "edad": 37,
    "pais": "Colombia",
    "compras": [300, 450, 600, 900, 1200],
    "email": "monica.guerrero@email.com",
    "fechaRegistro": new Date("2024-07-28")
  },
  {
    "nombre": "Nicolás Ortega",
    "edad": 23,
    "pais": "Argentina",
    "compras": [100, 200, 300],
    "email": "nicolas.ortega@email.com",
    "fechaRegistro": new Date("2024-08-15")
  }
]);

// Verificar la inserción
print("Documentos insertados correctamente.");
print("Total de clientes:", db.clientes.countDocuments());

// Mostrar algunos ejemplos
print("\nPrimeros 3 clientes:");
db.clientes.find().limit(3).pretty();