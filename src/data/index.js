import { sitio, redes } from './site.js';
import { planEstudio } from './plan-estudio.js';

// Vite llama a esta funcion por cada pagina (pagePath: "/index.html").
// Devuelve lo que las plantillas Handlebars pueden usar.
const getPageContext = () => ({
  sitio,
  redes,
  planEstudio,
});

export default getPageContext;
