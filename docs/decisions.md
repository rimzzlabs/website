# Decisions

Each entry says what was decided, why, and what was rejected. The newest entry is first.

## 2026-12-23: 3D desk on /uses

- **Page:** `/uses` and `/id/uses` show the desk as a 3D model. The link is in the main navigation, and so also in the "This Site" group of the footer. On the smallest phones the icons of the mobile bar shrink, because six do not fit at full width. Rejected: a link only in the "Others" group, because few visitors find it there.
- **Layout width:** below 96rem, the default layout is 42rem wide, and the wide and wider settings are 48rem and 54rem. Before, they were 36rem, 42rem, and 48rem. Six links with Indonesian labels need 41rem. Rejected: shorter labels and less space between the links, because the bar looked full.
- **Viewer:** plain three.js modules in `apps/web/src/lib/uses`, with a React island for the tooltips and the buttons. Rejected: react-three-fiber, because the viewer already worked without it and the page needs only one scene.
- **Interface:** the names and specs are tooltips on the 3D view, and the PC buttons are below it. The view has no frame and is as wide as the page. Rejected: a sidebar with a list of parts, because it took space from the model and showed the names twice. Each object also has a button that shows on keyboard focus.
- **Size:** from 1024 px, the 3D view fills the screen behind the navigation bar. The title and the buttons float on it, and the desk fits in the space between them. The title hides while a visitor zooms or holds an object, so the view can use the full height. On smaller screens, the title, the view, and the buttons are below each other. Held objects shrink when the specs need the space beside them. Rejected: a view between the title and the buttons on all screens, because it was only 490 px high on a 13-inch laptop and cut the desk. Rejected: a strict 16:9 box, because it leaves empty space on tall windows.
- **Loading:** three.js and the model are a separate download that starts when the viewer is visible. A still image fills the space until then. If the browser saves data, the visitor starts the download.
- **Model file:** `apps/web/src/assets/uses/uses-desk.glb` is 5.8 MB. Vite adds a hash to its name, so the `/_astro/*` cache rule applies. Rejected: a file in `public/`, because it has no long cache time and no hash.
- **Model source:** the Blender file and its scripts stay outside this repository, because they are large and the site does not need them to build. To update the model, replace the GLB file and the still image, and update `MODEL_SIZE` in `uses.astro`.
- **Specs as text:** the page also has the full list as HTML and as markdown. Search engines, agents, and visitors without WebGL can read it.
- **Theme:** the canvas is transparent. What is behind a held object fades out, so the page color shows through in both themes. Rejected: a veil in the page color, because a small color difference showed the edge of the canvas.
- **Motion:** the viewer follows the animation setting of the site, not only the setting of the system.
- **Zoom:** a pinch on a trackpad zooms the 3D view, not the site. Chrome and Firefox report it as a wheel event with the ctrl key, and Safari as gesture events. A scroll up zooms in, and a scroll down zooms out. At normal size, a scroll down moves the page. One scroll does one thing until it ends. Rejected: a wheel that always zooms, because the view fills the screen and visitors could not scroll past it.
