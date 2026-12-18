const btnPedir = document.querySelector("#btn-pedir");
const textoConsejo = document.querySelector("#consejo");
const textoEstado = document.querySelector("#estado");

const URL_CONSEJO = "https://api.adviceslip.com/advice";

async function traducirAEspanol(textoIngles) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textoIngles)}&langpair=en|es`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    throw new Error(`Error al traducir: ${respuesta.status}`);
  }
  const datos = await respuesta.json();
  return datos.responseData.translatedText;
}

async function obtenerConsejo() {
  btnPedir.disabled = true;
  textoEstado.textContent = "Cargando y traduciendo...";

  try {
    const respuesta = await fetch(`${URL_CONSEJO}?t=${Date.now()}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const consejoEnEspanol = await traducirAEspanol(datos.slip.advice);

    textoConsejo.textContent = `“${consejoEnEspanol}”`;
    textoEstado.textContent = `Consejo #${datos.slip.id}`;
  } catch (error) {
    textoEstado.textContent = "No se pudo cargar el consejo. Revisa tu conexión.";
    console.error(error);
  } finally {
    btnPedir.disabled = false;
  }
}

btnPedir.addEventListener("click", obtenerConsejo);
