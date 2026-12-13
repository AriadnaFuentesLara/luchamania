// Cinturón decorativo dibujado con SVG (no necesita imagen). No representa a ningún campeón.
// Tiene dos caras, frente y reverso, y gira en 3D con CSS (clase .cinturon-giro en globals.css).
export default function Cinturon() {
  return (
    <div className="cinturon mx-auto w-full max-w-sm perspective-[900px]" role="img" aria-label="Cinturón decorativo de Luchamanía girando">
      <div className="cinturon-giro relative aspect-[5/2] transform-3d">
        {/* Frente */}
        <svg viewBox="0 0 400 160" className="absolute inset-0 h-full w-full backface-hidden" aria-hidden="true">
          <defs>
            <linearGradient id="oro-cinturon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="75%" stopColor="#a16207" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          {/* Correa de cuero con costura amarilla */}
          <rect x="4" y="50" width="392" height="60" rx="30" fill="#1c1917" />
          <rect x="14" y="58" width="372" height="44" rx="22" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="6 5" />
          {/* Placas de los lados */}
          {[60, 340].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="80" r="24" fill="url(#oro-cinturon)" stroke="#713f12" strokeWidth="2" />
              <text x={cx} y="88" textAnchor="middle" fontSize="24" fill="#1c1917">★</text>
            </g>
          ))}
          {/* Placa central */}
          <ellipse cx="200" cy="80" rx="100" ry="74" fill="url(#oro-cinturon)" stroke="#713f12" strokeWidth="3" />
          <ellipse cx="200" cy="80" rx="84" ry="59" fill="none" stroke="#713f12" strokeWidth="2" />
          <text x="200" y="45" textAnchor="middle" fontSize="20" fill="#1c1917">★</text>
                    <text x="200" y="92" textAnchor="middle" fontSize="30" fontWeight="700" fill="#1c1917" className="font-display">LUCHAMANÍA</text>
          <text x="200" y="112" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="3" fill="#1c1917" className="font-display">COSTA RICA</text>
        </svg>

        {/* Reverso: girado 180°, solo se ve cuando el cinturón da la vuelta */}
        <svg viewBox="0 0 400 160" className="absolute inset-0 h-full w-full rotate-y-180 backface-hidden" aria-hidden="true">
          <rect x="4" y="50" width="392" height="60" rx="30" fill="#1c1917" />
          <rect x="14" y="58" width="372" height="44" rx="22" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="6 5" />
          <ellipse cx="200" cy="80" rx="100" ry="74" fill="#292524" stroke="#facc15" strokeWidth="3" />
          <text x="200" y="88" textAnchor="middle" fontSize="22" fontWeight="700" fill="#facc15" className="font-display">DESDE 1990</text>
        </svg>
      </div>
    </div>
  );
}