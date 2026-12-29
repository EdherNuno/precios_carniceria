const ALIAS_SECCION = {
  res: "res",
  cerdo: "cerdo",
  varios: "varios",
  "productos-varios": "varios",
  "productos varios": "varios",
  todas: "todas",
  todo: "todas",
};

function crearFilaProducto(item) {
  const fila = document.createElement("li");
  fila.className = "fila-producto";

  const nombre = document.createElement("span");
  nombre.className = "producto-nombre";
  nombre.textContent = item.nombre;

  const precio = document.createElement("span");
  if (item.precio > 0) {
    precio.className = "producto-precio";
    precio.textContent = `$${item.precio}`;
  } else {
    precio.className = "producto-precio pendiente";
    precio.textContent = "$ ---";
  }

  fila.append(nombre, precio);
  return fila;
}

async function cargarPrecios() {
  const contenedor = document.getElementById("app");

  try {
    const respuesta = await fetch("precios.json", { cache: "no-store" });
    if (!respuesta.ok) {
      throw new Error(`No se pudo cargar precios.json (${respuesta.status})`);
    }

    const datos = await respuesta.json();

    const params = new URLSearchParams(window.location.search);
    const rawSeccion = (params.get("seccion") || "todas").toLowerCase().trim();
    const seccionSolicitada = ALIAS_SECCION[rawSeccion] || rawSeccion;

    const seccionesFiltradas =
      seccionSolicitada === "todas"
        ? datos.secciones
        : datos.secciones.filter((s) => s.id.toLowerCase() === seccionSolicitada);

    const listaRender =
      seccionesFiltradas.length > 0 ? seccionesFiltradas : datos.secciones;

    document.title =
      listaRender.length === 1
        ? `${listaRender[0].titulo} - ${datos.negocio}`
        : `Lista de Precios - ${datos.negocio}`;

    const fragmento = document.createDocumentFragment();

    listaRender.forEach((seccion) => {
      const sectionEl = document.createElement("section");
      sectionEl.className = `seccion ${seccion.tema}`;
      sectionEl.id = seccion.id;

      // Encabezado: Logo (izquierda) + Nombre de la sección
      const headerEl = document.createElement("header");
      headerEl.className = "seccion-header";

      const logoDiv = document.createElement("div");
      logoDiv.className = "logo-contenedor";
      const logoImg = document.createElement("img");
      logoImg.src = datos.logo;
      logoImg.alt = `Logo ${datos.negocio}`;
      logoDiv.appendChild(logoImg);

      const tituloDiv = document.createElement("div");
      tituloDiv.className = "titulo-bloque";
      const h1 = document.createElement("h1");
      h1.textContent = seccion.titulo;
      const subtitulo = document.createElement("p");
      subtitulo.textContent = seccion.subtitulo || "Precio p/Kilo";
      tituloDiv.append(h1, subtitulo);

      const espaciador = document.createElement("div");
      espaciador.className = "espaciador-header";

      headerEl.append(logoDiv, tituloDiv, espaciador);

      // Dividir productos en 2 listas lado a lado
      const puntoMedio = Math.ceil(seccion.productos.length / 2);
      const izquierda = seccion.productos.slice(0, puntoMedio);
      const derecha = seccion.productos.slice(puntoMedio);

      const contenedorListas = document.createElement("div");
      contenedorListas.className = "listas-lado-a-lado";

      const ulIzquierda = document.createElement("ul");
      ulIzquierda.className = "columna-lista";
      izquierda.forEach((item) => ulIzquierda.appendChild(crearFilaProducto(item)));

      const ulDerecha = document.createElement("ul");
      ulDerecha.className = "columna-lista";
      derecha.forEach((item) => ulDerecha.appendChild(crearFilaProducto(item)));

      contenedorListas.append(ulIzquierda, ulDerecha);
      sectionEl.append(headerEl, contenedorListas);
      fragmento.appendChild(sectionEl);
    });

    contenedor.innerHTML = "";
    contenedor.appendChild(fragmento);
  } catch (error) {
    console.error("Error:", error);
    contenedor.innerHTML = `
      <div style="padding: 3rem; font-size: 1.8rem; color: #b91c1c; background: #fff;">
        Error al cargar los precios. Verifica que <code>precios.json</code> exista en la misma carpeta que <code>index.html</code>.
      </div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", cargarPrecios);
