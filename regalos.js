// Una entrada por ficha, en orden de lectura. Cada opción se puede elegir por separado.
const regalos = [
  {
    titulo: "Coche Beep Beep",
    imagen: "imagenes/regalos/01.webp",
    texto: "Gira el volante para dirigir este coche rojo con bocina y ruedas antideslizantes."
  },
  {
    titulo: "Cafetería de madera",
    imagen: "imagenes/regalos/02.webp",
    texto: "Una cafetería en miniatura con mostrador, cafetera, dulces y accesorios. Incluye 17 piezas."
  },
  {
    titulo: "Caja digital con escáner",
    imagen: "imagenes/regalos/03.webp",
    texto: "Caja registradora con cinco modos de juego y cuatro canciones."
  },
  {
    titulo: "Granja escuela",
    imagen: "imagenes/regalos/04.webp",
    texto: "Una excursión al establo, el molino y la casa del árbol con la vaca Lechera."
  },
  {
    titulo: "Pistas y coches de rescate",
    opciones: [
      {
        titulo: "Vehículos de emergencias",
        imagen: "imagenes/regalos/05a.webp",
        texto: "Un coche de policía, una ambulancia y un camión de bomberos con ruedas libres."
      },
      {
        titulo: "Pista en espiral",
        imagen: "imagenes/regalos/05b.webp",
        texto: "Un circuito en espiral con lanzadera y un coche para hacerlo bajar a toda velocidad."
      },
      {
        titulo: "Pista de carreras",
        imagen: "imagenes/regalos/05c.webp",
        texto: "Dos coches y dos lanzaderas para montar una pista doble, acrobática o larga."
      }
    ]
  },
  {
    titulo: "Moto de carreras",
    imagen: "imagenes/regalos/06.webp",
    texto: "Una moto teledirigida con mando en forma de manillar y giros de 360°."
  },
  {
    titulo: "Camiones y vehículos",
    opciones: [
      {
        titulo: "Tres vehículos de ciudad",
        imagen: "imagenes/regalos/07a.webp",
        texto: "Una ambulancia, un coche y un camión de bomberos para recorrer la ciudad."
      },
      {
        titulo: "Camión volquete",
        imagen: "imagenes/regalos/07b.webp",
        texto: "Un camión de 30 cm con caja abatible para cargar, transportar y descargar."
      },
      {
        titulo: "Seis minicamiones de servicio",
        imagen: "imagenes/regalos/07c.webp",
        texto: "Seis camiones de servicio con ruedas libres. Cada uno mide 11 cm."
      },
      {
        titulo: "Camión transportacoches",
        imagen: "imagenes/regalos/07d.webp",
        texto: "Un camión de dos pisos para transportar los cuatro coches que vienen con él."
      }
    ]
  },
  {
    titulo: "Spidey y Minnie",
    opciones: [
      {
        titulo: "Spidey Web Crawler",
        imagen: "imagenes/regalos/08a.webp",
        texto: "El coche teledirigido de Spidey a escala 1:24, con la figura fija al volante."
      },
      {
        titulo: "Minnie Roadster",
        imagen: "imagenes/regalos/08b.webp",
        texto: "El descapotable rosa de Minnie, de 19 cm, con mando a distancia."
      }
    ]
  },
  {
    titulo: "La Patrulla Canina",
    imagen: "imagenes/regalos/09.webp",
    texto: "Diez figuras de la Patrulla Canina para celebrar su décimo aniversario."
  },
  {
    titulo: "Camión de basura",
    imagen: "imagenes/regalos/10.webp",
    texto: "Bluey y Bingo salen de ruta con su camión de recogida, un contenedor y varios accesorios."
  },
  {
    titulo: "La familia de Bluey",
    imagen: "imagenes/regalos/11.webp",
    texto: "Bluey, Bingo, mamá y papá en un conjunto de cuatro figuras de entre 6 y 8 cm."
  },
  {
    titulo: "Camión de bomberos",
    imagen: "imagenes/regalos/12.webp",
    texto: "Un camión de 21 cm con escalera y dos figuras de Bluey."
  },
  {
    titulo: "Coche de policía",
    imagen: "imagenes/regalos/13.webp",
    texto: "Un coche patrulla del mundo de Bluey, con una figura y pegatinas para decorarlo."
  },
  {
    titulo: "Aston Martin de carreras",
    imagen: "imagenes/regalos/14.webp",
    texto: "Coche teledirigido con luz, sonidos de motor y marcha atrás."
  },
  {
    titulo: "Rayo Turbo Racer",
    imagen: "imagenes/regalos/15.webp",
    texto: "Rayo McQueen a escala 1:24, con mando a distancia y batería recargable por USB."
  },
  {
    titulo: "Carrito de la compra",
    imagen: "imagenes/regalos/16.webp",
    texto: "Un carrito de supermercado con 26 piezas de alimentos de juguete."
  },
  {
    titulo: "Caja registradora",
    imagen: "imagenes/regalos/17.webp",
    texto: "Caja de Dulce Hogar con cesta, monedas y billetes. Hay varios modelos."
  },
  {
    titulo: "Máscara de T-Rex",
    imagen: "imagenes/regalos/18.webp",
    texto: "Una máscara de dinosaurio de 27 cm con escamas verdes y grandes dientes."
  },
  {
    titulo: "Superpuños de Hulk",
    imagen: "imagenes/regalos/19.webp",
    texto: "Dos grandes puños verdes de los Vengadores con agarres interiores."
  }
];
