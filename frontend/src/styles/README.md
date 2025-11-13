Guía rápida de diseño (AulaSync)

- tokens.css: variables de color/espaciado/fuentes.
- pages/*.css: un archivo por vista. Puedes sobreescribir layout, tipografías y componentes de cada página.
- components/*.css: estilos por componente compartido (Navbar, SyncBar, etc.).

Convención de clases
- El contenedor raíz de cada vista usa `.page` y `.page-<nombre>` (ej. `.page.page-aulas`).
- Evita colisionar con utilidades de Tailwind: usa selectores más específicos `.page-<nombre> .bloque`.

Recomendación
- Mantén estilos de página en `styles/pages` y de componentes en `styles/components`.
- Si necesitas temas, edita `tokens.css` (CSS variables) y usa `var(--color-brand)` etc.

