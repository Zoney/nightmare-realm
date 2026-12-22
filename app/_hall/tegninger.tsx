// Alt som er tegnet i spillehallen. Fargene kommer fra hall.css, så rommet kan skifte mellom mørkt og lyst.

/** Øynene. `.iris` flyttes av pekeren (--ox/--oy fra Spillehall.tsx). */
function Oye({ x, y, vri = 0, s = 1 }: { x: number; y: number; vri?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${vri}) scale(${s})`}>
      <g className="blunk">
        <ellipse rx="66" ry="52" className="oye-hull" />
        <g className="iris">
          <ellipse rx="50" ry="40" className="oye-rod" />
          <ellipse rx="30" ry="25" className="oye-lys" />
          <ellipse rx="11" ry="21" className="oye-pupill" />
          <ellipse cx="-19" cy="-17" rx="12" ry="8" className="oye-glans" />
        </g>
      </g>
    </g>
  );
}

const GREIN =
  "M110 96C180 62 240 74 292 40C346 6 372 -62 352 -152C396 -92 408 -22 384 30C418 8 436 -22 434 -66C464 -22 458 32 426 66C470 58 504 30 520 -24C540 40 502 100 440 108L120 150Z";
const TORN = "M246 62C236 8 248 -34 288 -68C272 -24 278 12 302 46Z";

/** Skyggen på veggen: den gamle logoen, tegnet på nytt. */
export function Skygge() {
  return (
    <svg className="skygge" viewBox="-600 -330 1200 520" aria-hidden="true">
      <g className="skygge-kropp">
        <path d="M-300 -20C-250 -110 -262 -190 -150 -262C-60 -318 60 -318 150 -262C262 -190 250 -110 300 -20L240 130L-240 130Z" className="skygge-kant" />
        <g className="skygge-svart">
          <path d={GREIN} />
          <path d={TORN} />
          <g transform="scale(-1 1)">
            <path d={GREIN} />
            <path d={TORN} />
          </g>
          <path d="M-560 74C-470 40 -330 84 -190 60C-100 46 100 46 190 60C330 84 470 40 560 74C574 104 548 134 566 158C470 142 420 168 330 156L300 188L268 154C160 146 70 160 0 152C-80 162 -170 146 -268 156L-296 190L-330 156C-420 168 -470 142 -566 158C-548 134 -574 104 -560 74Z" />
          <circle cy="-104" r="188" />
        </g>
        <Oye x={-80} y={-96} vri={16} />
        <Oye x={80} y={-96} vri={-16} />
      </g>
    </svg>
  );
}

export function Oyne() {
  return (
    <svg className="oyne" viewBox="-170 -70 340 140" aria-hidden="true">
      <Oye x={-80} y={0} vri={14} />
      <Oye x={80} y={0} vri={-14} />
    </svg>
  );
}

/** Det skumle, slik det egentlig ser ut. */
export function Lille() {
  return (
    <svg className="lille-svg" viewBox="0 0 240 250" aria-hidden="true">
      <ellipse cx="116" cy="238" rx="86" ry="9" fill="#2b1212" opacity=".28" />
      <g fill="none" stroke="#2b1212" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        <path d="M72 62C58 44 54 28 58 8M60 40C46 38 38 30 34 18M150 62C164 44 168 28 164 8M162 40C176 38 184 30 188 18" />
      </g>
      <g fill="none" stroke="#7a4bd0" strokeWidth="5" strokeLinecap="round">
        <path d="M72 62C58 44 54 28 58 8M60 40C46 38 38 30 34 18M150 62C164 44 168 28 164 8M162 40C176 38 184 30 188 18" />
      </g>
      <path
        d="M111 46C122 38 128 46 136 50C146 46 152 54 158 62C170 62 172 72 176 82C186 88 184 98 186 108C194 118 188 126 188 136C192 148 184 154 180 164C178 176 168 178 160 186C150 196 140 192 130 198C118 206 108 198 98 200C86 202 78 194 68 190C56 188 52 178 46 170C36 162 38 152 34 142C28 130 34 122 32 112C30 100 38 94 42 84C44 72 52 70 60 62C66 52 76 52 84 50C94 42 102 50 111 46Z"
        fill="#4b2a86" stroke="#2b1212" strokeWidth="7" strokeLinejoin="round"
      />
      <path d="M62 86C70 72 84 64 98 62" fill="none" stroke="#8d68d8" strokeWidth="8" strokeLinecap="round" />
      <g className="blunk">
        <circle cx="82" cy="112" r="28" fill="#fff" stroke="#2b1212" strokeWidth="6" />
        <circle cx="138" cy="112" r="28" fill="#fff" stroke="#2b1212" strokeWidth="6" />
        <g className="iris iris-liten">
          <circle cx="84" cy="114" r="17" fill="#ff2f45" />
          <circle cx="136" cy="114" r="17" fill="#ff2f45" />
          <circle cx="84" cy="114" r="8" fill="#2b1212" />
          <circle cx="136" cy="114" r="8" fill="#2b1212" />
          <circle cx="78" cy="107" r="6" fill="#fff" />
          <circle cx="130" cy="107" r="6" fill="#fff" />
        </g>
      </g>
      <path d="M96 156C104 164 116 164 124 156" fill="none" stroke="#2b1212" strokeWidth="6" strokeLinecap="round" />
      <path d="M112 161L117 172L122 158Z" fill="#fff" stroke="#2b1212" strokeWidth="3" strokeLinejoin="round" />
      {/* Tøflene */}
      {[70, 146].map((x) => (
        <g key={x} transform={`translate(${x} 222)`} stroke="#2b1212" strokeWidth="6" strokeLinejoin="round">
          <path d="M-14 -20C-22 -44 -10 -46 -6 -20M6 -20C10 -46 22 -44 14 -20" fill="#ff9dbd" />
          <path d="M-34 10C-36 -14 -16 -24 2 -22C24 -20 36 -10 34 10Z" fill="#ff9dbd" />
          <circle cx="-10" cy="-6" r="2.5" fill="#2b1212" />
          <circle cx="12" cy="-6" r="2.5" fill="#2b1212" />
        </g>
      ))}
      {/* Koppen */}
      <g stroke="#2b1212" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M222 146C240 146 240 176 218 176" fill="none" />
        <path d="M176 134H222V176C222 188 214 194 204 194H194C184 194 176 188 176 176Z" fill="#fff3d6" />
        <path d="M190 122C186 114 196 110 192 102M208 122C204 114 214 110 210 102" fill="none" stroke="#fff" strokeWidth="5" className="damp" />
        <ellipse cx="177" cy="164" rx="13" ry="11" fill="#4b2a86" />
      </g>
    </svg>
  );
}

/** Lampa i taket. */
export function Lampe() {
  return (
    <svg className="lampe-svg" viewBox="0 0 180 150" aria-hidden="true">
      <path d="M90 0V34" stroke="var(--blekk)" strokeWidth="7" />
      <circle cx="90" cy="112" r="24" className="paere" />
      <path d="M66 34H114C120 34 122 38 124 44L168 104C172 112 168 116 160 116H20C12 116 8 112 12 104L56 44C58 38 60 34 66 34Z" className="skjerm-lampe" />
      <path d="M62 52L36 92" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity="var(--glans)" />
    </svg>
  );
}

/** Snora. Håndtaket er selvsagt en pølse. */
export function Snor() {
  return (
    <svg className="snor-svg" viewBox="0 0 60 210" aria-hidden="true">
      <path d="M30 0V140" stroke="var(--snor)" strokeWidth="5" strokeDasharray="9 3" />
      <circle cx="30" cy="140" r="6" fill="var(--snor)" />
      <path d="M30 146C44 146 47 156 45 170C44 190 40 204 30 204C20 204 16 190 15 170C13 156 16 146 30 146Z" className="polse" />
      <path d="M24 160C22 172 23 182 26 192" className="polse-glans" />
      <path d="M30 204L25 209M30 204L35 209" stroke="var(--blekk)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Valpen som er like lang som skjermen: bakende, kropp som strekkes, og hode. */
export function Bakende() {
  return (
    <svg className="valp-bak" viewBox="0 0 150 170" aria-hidden="true">
      <g stroke="var(--blekk)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        <path className="hale" d="M44 72C18 62 8 38 20 12C32 6 40 12 40 22C38 40 48 52 66 58Z" fill="var(--pels)" />
        <path d="M58 118V152M100 118V152" stroke="var(--blekk)" strokeWidth="31" />
        <path d="M58 118V152M100 118V152" stroke="var(--pels-mork)" strokeWidth="17" />
        <path d="M150 48H78C48 48 30 66 30 90C30 114 48 130 78 130H150" fill="var(--pels)" />
        <path d="M150 112H80C68 112 60 110 54 104" fill="none" stroke="var(--pels-mork)" strokeWidth="9" />
        <path d="M150 66H84" fill="none" stroke="var(--pels-lys)" strokeWidth="9" />
        <ellipse cx="60" cy="154" rx="20" ry="11" fill="var(--pote)" />
        <ellipse cx="102" cy="154" rx="20" ry="11" fill="var(--pote)" />
      </g>
    </svg>
  );
}

export function Hode() {
  return (
    <svg className="valp-hode" viewBox="0 0 230 170" aria-hidden="true">
      <g stroke="var(--blekk)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        <path d="M34 118V152M78 118V152" stroke="var(--blekk)" strokeWidth="31" />
        <path d="M34 118V152M78 118V152" stroke="var(--pels-mork)" strokeWidth="17" />
        <path d="M0 48H90C120 60 124 110 96 130H0" fill="var(--pels)" />
        <path d="M0 112H70" fill="none" stroke="var(--pels-mork)" strokeWidth="9" />
        <path d="M0 66H60" fill="none" stroke="var(--pels-lys)" strokeWidth="9" />
        <ellipse cx="36" cy="154" rx="20" ry="11" fill="var(--pote)" />
        <ellipse cx="80" cy="154" rx="20" ry="11" fill="var(--pote)" />
        <g className="nikk">
          <path d="M96 62C96 26 124 8 152 8C182 8 208 28 208 64C208 100 184 120 152 120C120 120 96 100 96 62Z" fill="var(--pels)" />
          <path d="M152 8C146 24 146 36 152 48C160 36 160 24 152 8Z" fill="var(--pels-lys)" stroke="none" />
          <path d="M124 82C124 66 138 62 152 62C166 62 182 66 182 82C182 100 168 110 152 110C138 110 124 100 124 82Z" fill="var(--pote)" stroke="none" />
          <path d="M106 24C80 20 66 46 72 76C76 94 92 94 98 80C104 62 104 44 118 26Z" fill="var(--ore)" />
          <path d="M198 24C222 20 232 46 226 76C222 94 208 94 202 80C198 62 198 44 186 26Z" fill="var(--ore)" />
          <path className="tunge" d="M142 98C140 122 146 130 153 130C160 130 166 122 164 98Z" fill="#ff7f8f" />
          <path d="M134 92C140 102 148 102 153 94C158 102 166 102 172 92" fill="none" />
          <ellipse cx="153" cy="74" rx="13" ry="9" fill="var(--blekk)" stroke="none" />
          <ellipse cx="149" cy="71" rx="4" ry="2.5" fill="#fff" stroke="none" opacity=".8" />
          <g className="blunk">
            <circle cx="131" cy="54" r="15" fill="#fff" strokeWidth="5" />
            <circle cx="175" cy="54" r="15" fill="#fff" strokeWidth="5" />
            <g className="iris iris-liten" stroke="none">
              <circle cx="132" cy="55" r="8" fill="#18a7ac" />
              <circle cx="174" cy="55" r="8" fill="#18a7ac" />
              <circle cx="132" cy="55" r="4.5" fill="#111018" />
              <circle cx="174" cy="55" r="4.5" fill="#111018" />
              <circle cx="129" cy="52" r="3" fill="#fff" />
              <circle cx="171" cy="52" r="3" fill="#fff" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
