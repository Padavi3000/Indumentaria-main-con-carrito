export const categories = [
  {
    id: "remeras",
    name: "Remeras",
    href: "remeras.html",
    image: "img/remeras/Remera.jpg",
    description: "Basicos frescos para todos los dias."
  },
  {
    id: "abrigos",
    name: "Abrigos",
    href: "abrigos.html",
    image: "img/abrigos/Abrigo.jpg",
    description: "Capas comodas para dias frescos."
  },
  {
    id: "accesorios",
    name: "Accesorios",
    href: "accesorios.html",
    image: "img/accesorios/accesorios1.jpeg",
    description: "Detalles para completar el look."
  },
  {
    id: "pantalones",
    name: "Pantalones",
    href: "pantalones.html",
    image: "img/pantalones/Pantalon.jpg",
    description: "Cortes practicos y combinables."
  },
  {
    id: "vestidos",
    name: "Vestidos",
    href: "vestidos.html",
    image: "img/vestidos/vestido1.jpeg",
    description: "Opciones livianas para salir."
  },
  {
    id: "calzados",
    name: "Calzados",
    href: "calzados.html",
    image: "img/calzados/calzado1.jpg",
    description: "Modelos urbanos para completar el outfit."
  }
];

const apparelSizes = ["S", "M", "L", "XL"];
const pantsSizes = ["36", "38", "40", "42", "44"];
const shoeSizes = ["36", "37", "38", "39", "40", "41"];
const oneSize = ["Unico"];

const colors = {
  abrigos: ["Negro", "Rosa", "Beige"],
  accesorios: ["Dorado", "Negro", "Natural"],
  calzados: ["Blanco", "Negro", "Suela"],
  pantalones: ["Azul", "Negro", "Crudo"],
  remeras: ["Blanco", "Negro", "Rosa"],
  vestidos: ["Rosa", "Negro", "Verde"]
};

function product(category, number, image, price = 5000, previousPrice = 30000) {
  const sizeMap = {
    accesorios: oneSize,
    calzados: shoeSizes,
    pantalones: pantsSizes
  };

  return {
    id: `${category}-${number}`,
    category,
    name: `${categoryLabel(category)} ${number}`,
    image,
    price,
    previousPrice,
    sizes: sizeMap[category] || apparelSizes,
    colors: colors[category],
    stock: 8 + number,
    description: "Producto seleccionado de la coleccion actual."
  };
}

function categoryLabel(category) {
  const labels = {
    abrigos: "Abrigo",
    accesorios: "Accesorio",
    calzados: "Calzado",
    pantalones: "Pantalon",
    remeras: "Remera",
    vestidos: "Vestido"
  };

  return labels[category] || "Producto";
}

export const products = [
  product("abrigos", 1, "img/abrigos/Abrigo.jpg"),
  product("abrigos", 2, "img/abrigos/abrigo2.jpeg"),
  product("abrigos", 3, "img/abrigos/abrigo3.jpeg"),
  product("abrigos", 4, "img/abrigos/abrigo4.jpg"),
  product("abrigos", 5, "img/abrigos/abrigo5.jpeg"),
  product("abrigos", 6, "img/abrigos/abrigo6.jpg"),
  product("accesorios", 1, "img/accesorios/accesorios1.jpeg"),
  product("accesorios", 2, "img/accesorios/accesorios2.jpeg"),
  product("accesorios", 3, "img/accesorios/accesorios3.jpeg"),
  product("accesorios", 4, "img/accesorios/accesorios4.jpeg"),
  product("accesorios", 5, "img/accesorios/accesorios5.webp"),
  product("accesorios", 6, "img/accesorios/accesorios6.webp"),
  product("calzados", 1, "img/calzados/calzado1.jpg"),
  product("calzados", 2, "img/calzados/calzado2.jpg"),
  product("calzados", 3, "img/calzados/calzado3.jpg"),
  product("calzados", 4, "img/calzados/calzado4.jpeg"),
  product("calzados", 5, "img/calzados/calzado5.webp"),
  product("calzados", 6, "img/calzados/calzado6.png"),
  product("pantalones", 1, "img/pantalones/Pantalon.jpg"),
  product("pantalones", 2, "img/pantalones/pantalon1.jpeg"),
  product("pantalones", 3, "img/pantalones/pantalon2.jpeg"),
  product("pantalones", 4, "img/pantalones/pantalon3.jpg"),
  product("pantalones", 5, "img/pantalones/pantalon4.jpg"),
  product("pantalones", 6, "img/pantalones/pantalon5.jfif"),
  product("remeras", 1, "img/remeras/Remera.jpg"),
  product("remeras", 2, "img/remeras/remera1.jpeg"),
  product("remeras", 3, "img/remeras/remera2.jpeg"),
  product("remeras", 4, "img/remeras/remera3.jpeg"),
  product("remeras", 5, "img/remeras/Remera2.jpg"),
  product("remeras", 6, "img/remeras/Remera3.jpg"),
  product("vestidos", 1, "img/vestidos/vestido1.jpeg"),
  product("vestidos", 2, "img/vestidos/vestido2.jpeg"),
  product("vestidos", 3, "img/vestidos/vestido3.jpeg"),
  product("vestidos", 4, "img/vestidos/vestido4.jpeg"),
  product("vestidos", 5, "img/vestidos/vestido5.jpg"),
  product("vestidos", 6, "img/vestidos/vestido6.jpg")
];

export function getCategory(categoryId) {
  return categories.find(category => category.id === categoryId);
}

export function getProductsByCategory(categoryId) {
  return products.filter(productItem => productItem.category === categoryId);
}

export function getProduct(productId) {
  return products.find(productItem => productItem.id === productId);
}
