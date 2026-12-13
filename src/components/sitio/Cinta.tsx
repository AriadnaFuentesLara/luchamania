const frases = ["Lucha libre en Costa Rica", "Acción desde la tercera cuerda", "¡Viva la lucha tica!", "Máscaras y campeonatos"];

// La franja negra inclinada con frases, de la identidad de marca.
// Tiene dos copias iguales del texto: la animación corre la mitad del ancho
// y vuelve a empezar, así se ve como una cinta sin fin.
export default function Cinta() {
  return (
    <div aria-hidden="true" className="-rotate-1 overflow-hidden bg-tinta py-3">
      <div className="cinta-movil flex w-max">
        {[1, 2].map((copia) => (
          <p key={copia} className="flex shrink-0 gap-10 whitespace-nowrap pr-10 font-display text-xl font-bold uppercase text-marca sm:text-2xl">
            {[...frases, ...frases].map((frase, i) => (
              <span key={i}>★ {frase}</span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}
