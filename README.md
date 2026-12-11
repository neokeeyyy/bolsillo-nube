# Bolsillo Nube

PWA de finanzas personales para GitHub Pages, conectada a Google Sheets mediante Google Apps Script. Incluye la interfaz recibida en `gastos-pwa.zip` y el backend recibido en `Code.gs`.

## Publicación en GitHub Pages

En **Settings → Pages**, selecciona **GitHub Actions** como fuente. El workflow `Deploy GitHub Pages` publica automáticamente la rama `main`; luego abre la URL indicada en esa sección. La app se puede instalar desde un navegador compatible.

## Configurar Google Apps Script

1. Crea una hoja de cálculo y abre **Extensiones → Apps Script**.
2. Copia el contenido de `apps-script/Code.gs` en el editor y guarda.
3. Ejecuta `configurar` una vez para crear las hojas y el tablero; autoriza los permisos solicitados.
4. Ejecuta `crearToken` y copia el token desde el registro de ejecución. Mantén privado ese registro y no guardes el token en Git.
5. Despliega como **Web app**, selecciona ejecutar como tu cuenta y permite el acceso a **Anyone**. Copia la URL terminada en `/exec`.
6. Abre Bolsillo Nube, pega la URL y el token en **Conectar**.

El backend valida el token guardado en las propiedades del proyecto de Apps Script y admite las acciones `datos` y `guardar`. La app conserva la URL y el token en `localStorage` del navegador. Cualquier persona que obtenga el token podrá registrar movimientos en la hoja; no lo compartas ni lo incrustes en los archivos públicos del sitio.
