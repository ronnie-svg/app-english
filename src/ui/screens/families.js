// Screen: information for families (privacy). Written in Spanish for parents.

import { $ } from "../../core/utils.js";
import { band } from "../components.js";

export function renderFamilies(goBack) {
  $("#app").innerHTML =
    band(
      `<h1 lang="es">Para familias</h1><p class="lead" lang="es">Qué guarda Txinparta English y qué no.</p>`,
      "Back",
    ) +
    `<div class="wrap prose" lang="es">
    <h2>Qué guardamos</h2>
    <ul>
      <li>Un <b>apodo</b> inventado y un <b>dibujo</b> (avatar).</li>
      <li>El <b>progreso del juego</b>: puntos, estrellas, racha, misiones y el nivel elegido.</li>
    </ul>
    <h2>Qué no guardamos</h2>
    <ul>
      <li>Nombres reales, edades, correos, fotos, voz ni ubicación.</li>
      <li>No hay cuentas, publicidad, analítica ni cookies de terceros.</li>
      <li>La app no hace peticiones a otras empresas: las fuentes y los sonidos van incluidos en la propia app.</li>
    </ul>
    <h2>Dónde se guarda</h2>
    <p>En el navegador de este dispositivo (almacenamiento local). Si la app se usa dentro de Claude con la sesión de un adulto, también se guarda una copia en la cuenta de ese adulto para que el progreso siga en otros dispositivos.</p>
    <h2>Pasar un perfil a otro dispositivo</h2>
    <p>En <i>Settings → Copy my code</i> se genera un código con el progreso del juego. No contiene datos personales, pero es mejor no compartirlo fuera de la familia. Los códigos que se pegan en la app se revisan y limpian antes de usarse.</p>
    <h2>Cómo borrar los datos</h2>
    <p>Dentro del perfil: <i>Settings → Delete this player</i>. Para borrarlo todo, borra los datos de este sitio en el navegador.</p>
    <h2>Créditos</h2>
    <p>Dibujos: <a href="https://github.com/jdecked/twemoji" rel="noopener noreferrer" target="_blank">Twemoji</a> © Twitter, Inc. y colaboradores, licencia <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">CC BY 4.0</a>. Iconos de interfaz: <a href="https://phosphoricons.com" rel="noopener noreferrer" target="_blank">Phosphor Icons</a> (MIT). Fuentes: Baloo 2, Nunito, Fredoka, Pacifico, Permanent Marker, Bungee y Press Start 2P (SIL Open Font License).</p>
    <h2>Menores de 14 años</h2>
    <p>La app está pensada para que no haga falta ningún dato personal. Recomendamos que los niños usen un apodo inventado y que un adulto supervise la creación del perfil.</p>
    </div>`;
  $("#back").onclick = goBack;
}
