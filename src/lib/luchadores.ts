// Luchadores que aparecen en la página de inicio.
// Solo agregar personas que dieron permiso para usar su foto y su nombre.
// La foto va en public/luchadores/ y aquí se escribe SIN "public": "/luchadores/archivo.jpg".
// Si todavía no hay foto, poner foto: null y se muestra la inicial del apodo.

export type Luchador = {
  nombre: string;
  apodo: string;
  foto: string | null;
  disciplina: string;
  dato: string;
};

export const luchadores: Luchador[] = [
  {
    nombre: "Raúl Rodríguez",
    apodo: "Kaiser",
    foto: "/luchadores/luchador1.jpg",
    disciplina: "Lucha libre",
    dato: "Entrena con nosotros desde 2015",
  },
  {
    nombre: "Randy Lara",
    apodo: "Látigo",
    foto: "/luchadores/luchador2.jpg",
    disciplina: "Lucha libre",
    dato: "Le encantan las llaves y los vuelos",
  },
  {
    nombre: "Carlos Mendoza",
    apodo: "El Destructor",
    foto: "/luchadores/luchador3.jpg",
    disciplina: "Lucha libre",
    dato: "Pelea con ágilidad y fuerza",
  },
];