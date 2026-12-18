const btnPedir = document.querySelector("#btn-pedir");
const btnCopiar = document.querySelector("#btn-copiar");
const btnCompartir = document.querySelector("#btn-compartir");
const textoConsejo = document.querySelector("#consejo");
const textoEstado = document.querySelector("#estado");
const conejitoEl = document.querySelector("#conejito");

const URL_CONSEJO = "https://api.adviceslip.com/advice";

let consejoActual = "";
let idConsejoActual = null;

function animarConejito() {
  conejitoEl.classList.remove("saltando");
  void conejitoEl.offsetWidth;
  conejitoEl.classList.add("saltando");
}

function mostrarConsejoAnimado(texto) {
  textoConsejo.textContent = texto;
  textoConsejo.classList.remove("aparecer");
  void textoConsejo.offsetWidth;
  textoConsejo.classList.add("aparecer");
}

function mostrarAvisoTemporal(mensaje, esExito = true) {
  textoEstado.textContent = mensaje;
  textoEstado.classList.toggle("aviso-ok", esExito);
}

async function traducirAEspanol(textoIngles) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textoIngles)}&langpair=en|es`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    throw new Error(`Error al traducir: ${respuesta.status}`);
  }
  const datos = await respuesta.json();
  return datos.responseData.translatedText;
}

async function copiarTextoAlPortapapeles(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(texto);
    return true;
  }

  // Respaldo clásico si el entorno no permite clipboard directo
  const areaTemporal = document.createElement("textarea");
  areaTemporal.value = texto;
  areaTemporal.style.position = "fixed";
  areaTemporal.style.opacity = "0";
  document.body.appendChild(areaTemporal);
  areaTemporal.select();
  const copiado = document.execCommand("copy");
  document.body.removeChild(areaTemporal);
  return copiado;
}

async function obtenerConsejo() {
  btnPedir.disabled = true;
  btnCopiar.disabled = true;
  btnCompartir.disabled = true;
  mostrarAvisoTemporal("El conejito está buscando y traduciendo...", false);
  animarConejito();

  try {
    const respuesta = await fetch(`${URL_CONSEJO}?t=${Date.now()}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const consejoEnEspanol = await traducirAEspanol(datos.slip.advice);

    consejoActual = consejoEnEspanol;
    idConsejoActual = datos.slip.id;

    mostrarConsejoAnimado(`“${consejoActual}”`);
    mostrarAvisoTemporal(`Consejito #${idConsejoActual}`, true);
    animarConejito();

    btnCopiar.disabled = false;
    btnCompartir.disabled = false;
  } catch (error) {
    mostrarConsejoAnimado("¡Ups! El conejito tropezó con la conexión.");
    mostrarAvisoTemporal("No se pudo cargar el consejo. Inténtalo de nuevo.", false);
    console.error(error);
  } finally {
    btnPedir.disabled = false;
  }
}

function armarTextoParaCompartir() {
  return `🐰 Un consejito de un conejito: “${consejoActual}”`;
}

btnPedir.addEventListener("click", obtenerConsejo);

btnCopiar.addEventListener("click", async () => {
  if (!consejoActual) return;
  try {
    await copiarTextoAlPortapapeles(armarTextoParaCompartir());
    mostrarAvisoTemporal("¡Consejito copiado al portapapeles!", true);
  } catch (error) {
    mostrarAvisoTemporal("No se pudo copiar automáticamente.", false);
    console.error(error);
  }
});

btnCompartir.addEventListener("click", async () => {
  if (!consejoActual) return;
  const mensaje = armarTextoParaCompartir();

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Un consejito de un conejito",
        text: mensaje
      });
      mostrarAvisoTemporal("¡Consejito compartido!", true);
      return;
    } catch (error) {
      // Si el usuario cerró el menú de compartir, no mostramos error molesto
      if (error && error.name === "AbortError") return;
    }
  }

  // En computadoras sin navigator.share, copiamos el texto para pegar en WhatsApp/chat
  try {
    await copiarTextoAlPortapapeles(mensaje);
    mostrarAvisoTemporal("Listo para pegar: ¡copiado al portapapeles!", true);
  } catch (error) {
    mostrarAvisoTemporal("Copia el texto manualmente desde la tarjeta.", false);
  }
});
