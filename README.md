# Bolsillo Nube

PWA de finanzas personales para GitHub Pages, con backend de Google Apps Script y Google Sheets.

## Estructura

```text
.
├── .github/workflows/deploy-pages.yml
├── backend/apps-script/Code.gs
├── site/
│   ├── assets/
│   │   ├── css/app.css
│   │   ├── icons/
│   │   └── js/app.js
│   ├── index.html
│   ├── manifest.webmanifest
│   └── sw.js
└── README.md
```

`site/` contiene exclusivamente los archivos servidos por Pages. El backend se mantiene separado porque se instala en Apps Script, no se publica como parte del sitio.

## Desarrollo local

Desde la raíz del repositorio:

```sh
python3 -m http.server 8000 --directory site
```

Abre `http://localhost:8000`. Se necesita servirlo por HTTP para probar el service worker.

## Publicación en GitHub Pages

En **Settings → Pages**, selecciona **GitHub Actions** como fuente. El workflow publica automáticamente el contenido de `site/` al hacer push a `main`; también se puede ejecutar manualmente desde **Actions**.

## Configurar Google Apps Script

1. Crea una hoja de cálculo y abre **Extensiones → Apps Script**.
2. Copia `backend/apps-script/Code.gs` en el editor y guarda.
3. Ejecuta `configurar` una vez para crear las hojas y el tablero; autoriza los permisos solicitados.
4. Ejecuta `crearToken` y copia el token desde el registro de ejecución. Mantén privado ese registro y no guardes el token en Git.
5. Despliega como **Web app**, selecciona ejecutar como tu cuenta y permite el acceso a **Anyone**. Copia la URL terminada en `/exec`.
6. Abre Bolsillo Nube, pega la URL y el token en **Conectar**.

El backend valida el token guardado en las propiedades del proyecto de Apps Script y admite las acciones `datos` y `guardar`. La app conserva la URL y el token en `localStorage` del navegador. Cualquier persona que obtenga el token podrá registrar movimientos en la hoja; no lo compartas ni lo incrustes en los archivos públicos del sitio.
