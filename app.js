const btnPedir = document.querySelector("#btn-pedir");
const textoConsejo = document.querySelector("#consejo");
const textoEstado = document.querySelector("#estado");

const URL_API = "https://api.adviceslip.com/advice";

async function obtenerConsejo() {
  btnPedir.disabled = true;
  textoEstado.textContent = "Cargando desde internet...";

  try {
    // Agregamos ?t=... para evitar que el navegador repita la misma respuesta cacheada
    const respuesta = await fetch(`${URL_API}?t=${Date.now()}`);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    textoConsejo.textContent = `“${datos.slip.advice}”`;
    textoEstado.textContent = `Consejo #${datos.slip.id}`;
  } catch (error) {
    textoEstado.textContent = "No se pudo cargar el consejo. Revisa tu conexión.";
    console.error(error);
  } finally {
    btnPedir.disabled = false;
  }
}

btnPedir.addEventListener("click", obtenerConsejo);
