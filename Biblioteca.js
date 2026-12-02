const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Inventario inicial de la biblioteca.
let librosDisponibles = [
    ["Cien años de soledad", "Gabriel García Márquez"],
    ["Don Quijote de la Mancha", "Miguel de Cervantes"],
    ["El principito", "Antoine de Saint-Exupéry"],
    ["La Odisea", "Homero"],
    ["Hábitos atómicos", "James Clear"]
];

let librosPrestados = [];

function preguntar(mensaje) {
    return new Promise((resolve) => {
        rl.question(mensaje, (respuesta) => {
            resolve(respuesta.trim());
        });
    });
}

function mostrarLista(titulo, lista) {
    console.log(`\n${titulo}`);

    if (lista.length === 0) {
        console.log("No hay libros registrados en esta sección.");
        return;
    }

    // Desestructuración y método map().
    const listaFormateada = lista.map(([nombre, autor], indice) => {
        return `${indice + 1}. ${nombre} - ${autor}`;
    });

    listaFormateada.forEach((libro) => console.log(libro));
}

function mostrarCatalogo() {
    console.log("\n========== CATÁLOGO DE LA BIBLIOTECA ==========");
    mostrarLista("LIBROS DISPONIBLES", librosDisponibles);
    mostrarLista("LIBROS PRESTADOS", librosPrestados);
}

function buscarIndicePorTitulo(lista, tituloBuscado) {
    return lista.findIndex(([titulo]) => {
        return titulo.toLowerCase() === tituloBuscado.toLowerCase();
    });
}

async function registrarLibro() {
    const titulo = await preguntar("Escribe el título del libro: ");

    if (titulo === "") {
        console.log("El título no puede quedar vacío.");
        return;
    }

    const autor = await preguntar("Escribe el autor del libro: ");

    if (autor === "") {
        console.log("El autor no puede quedar vacío.");
        return;
    }

    console.log("\n¿Dónde deseas agregar el libro?");
    console.log("1. Al inicio de la lista");
    console.log("2. Al final de la lista");

    const posicion = await preguntar("Selecciona una opción: ");

    const nuevoLibro = [titulo, autor];

    if (posicion === "1") {
        librosDisponibles = [nuevoLibro, ...librosDisponibles];
        console.log("Libro agregado al inicio de la lista.");
    } else if (posicion === "2") {
        librosDisponibles = [...librosDisponibles, nuevoLibro];
        console.log("Libro agregado al final de la lista.");
    } else {
        console.log("Opción no válida. No se agregó el libro.");
    }
}

async function prestarLibro() {
    if (librosDisponibles.length === 0) {
        console.log("No hay libros disponibles para prestar.");
        return;
    }

    mostrarLista("LIBROS DISPONIBLES", librosDisponibles);

    const tituloBuscado = await preguntar(
        "\nEscribe el título exacto del libro que deseas prestar: "
    );

    const indice = buscarIndicePorTitulo(
        librosDisponibles,
        tituloBuscado
    );

    if (indice === -1) {
        const indicePrestado = buscarIndicePorTitulo(
            librosPrestados,
            tituloBuscado
        );

        if (indicePrestado !== -1) {
            console.log("Ese libro ya se encuentra prestado.");
        } else {
            console.log("El libro no se encuentra registrado en la biblioteca.");
        }

        return;
    }

    // Desestructuración.
    const [titulo, autor] = librosDisponibles[indice];

    // Spread: retirar el libro de disponibles.
    librosDisponibles = [
        ...librosDisponibles.slice(0, indice),
        ...librosDisponibles.slice(indice + 1)
    ];

    // Spread: agregar el libro a prestados.
    librosPrestados = [...librosPrestados, [titulo, autor]];

    console.log(`Préstamo registrado: ${titulo} - ${autor}`);
}

async function devolverLibro() {
    if (librosPrestados.length === 0) {
        console.log("No hay libros pendientes de devolución.");
        return;
    }

    mostrarLista("LIBROS PRESTADOS", librosPrestados);

    const tituloBuscado = await preguntar(
        "\nEscribe el título exacto del libro que deseas devolver: "
    );

    const indice = buscarIndicePorTitulo(
        librosPrestados,
        tituloBuscado
    );

    if (indice === -1) {
        console.log("Ese libro no aparece en la lista de préstamos.");
        return;
    }

    const [titulo, autor] = librosPrestados[indice];

    librosPrestados = [
        ...librosPrestados.slice(0, indice),
        ...librosPrestados.slice(indice + 1)
    ];

    librosDisponibles = [...librosDisponibles, [titulo, autor]];

    console.log(`Devolución registrada: ${titulo} - ${autor}`);
}

async function buscarLibro() {
    const palabra = await preguntar(
        "Escribe el título o una palabra clave: "
    );

    if (palabra === "") {
        console.log("Debes escribir un título o una palabra clave.");
        return;
    }

    const disponibles = librosDisponibles.filter(([titulo, autor]) => {
        return `${titulo} ${autor}`.toLowerCase().includes(
            palabra.toLowerCase()
        );
    });

    const prestados = librosPrestados.filter(([titulo, autor]) => {
        return `${titulo} ${autor}`.toLowerCase().includes(
            palabra.toLowerCase()
        );
    });

    // map() y Spread (...).
    const resultados = [
        ...disponibles.map(([titulo, autor]) =>
            `DISPONIBLE: ${titulo} - ${autor}`
        ),

        ...prestados.map(([titulo, autor]) =>
            `PRESTADO: ${titulo} - ${autor}`
        )
    ];

    if (resultados.length === 0) {
        console.log("No se encontraron libros con esa búsqueda.");
        return;
    }

    console.log("\nRESULTADOS DE LA BÚSQUEDA:");

    resultados.forEach((resultado) => console.log(resultado));
}

async function menuPrincipal() {
    let opcion = "";

    while (opcion !== "6") {
        console.log("\n========== BIBLIOTECA CENTRAL ==========");
        console.log("1. Mostrar catálogo de libros");
        console.log("2. Registrar un nuevo libro");
        console.log("3. Prestar un libro");
        console.log("4. Registrar devolución");
        console.log("5. Buscar libro y verificar su estado");
        console.log("6. Salir");

        opcion = await preguntar("Selecciona una opción: ");

        switch (opcion) {
            case "1":
                mostrarCatalogo();
                break;

            case "2":
                await registrarLibro();
                break;

            case "3":
                await prestarLibro();
                break;

            case "4":
                await devolverLibro();
                break;

            case "5":
                await buscarLibro();
                break;

            case "6":
                console.log(
                    "Gracias por utilizar el sistema de la Biblioteca Central."
                );
                break;

            default:
                console.log("Opción no válida. Selecciona un número del 1 al 6.");
        }
    }

    rl.close();
}

menuPrincipal();
