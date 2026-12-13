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
    nombre: "Nombre Apellido",
    apodo: "El Apodo",
    foto: null,
    disciplina: "Lucha libre",
    dato: "Entrena con nosotros desde 2015",
  },
  {
    nombre: "Nombre Apellido",
    apodo: "La Apodo",
    foto: null,
    disciplina: "Lucha olímpica",
    dato: "Le encantan las llaves de sumisión",
  },
  {
    nombre: "Nombre Apellido",
    apodo: "Otro Apodo",
    foto: null,
    disciplina: "Artes marciales mixtas",
    dato: "Instructor de la escuela",
  },
];