# Bolsillo Nube

Control personal de gastos con una interfaz en GitHub Pages y almacenamiento en Google Sheets mediante Google Apps Script. La conexión usa un token que se configura en el navegador; no se incluye ningún secreto en este repositorio.

## Despliegue en GitHub Pages

1. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente.
2. El workflow `Deploy GitHub Pages` publicará la app al hacer push a `main` (o al ejecutarlo manualmente desde **Actions**).
3. Abre la URL de Pages que GitHub muestra en **Settings → Pages**.

## Configurar Google Apps Script

1. Crea una hoja de cálculo de Google y abre **Extensiones → Apps Script**.
2. Copia `apps-script/Code.gs` en el editor de Apps Script y crea un archivo HTML llamado `Bridge`; copia ahí `apps-script/Bridge.html`.
3. En **Project Settings → Script properties**, añade:
   - `SPREADSHEET_ID`: el identificador de la hoja de cálculo (el segmento entre `/d/` y `/edit` en su URL).
   - `API_TOKEN`: un token largo y aleatorio. Genéralo y guárdalo de forma privada; no lo añadas a Git.
4. Despliega como **Web app**, ejecutando como tu cuenta y permitiendo el acceso a **Anyone**. La app valida el token antes de leer o modificar datos. Copia la URL terminada en `/exec`.
5. En Bolsillo Nube, pega esa URL y el token en **Conexión** y pulsa **Conectar**.

La página guarda la URL y el token solo en el almacenamiento local del navegador desde el que se configuran. No compartas el token: quien lo conozca puede operar con los gastos de esa hoja. El repositorio y la aplicación Pages son públicos; no incrustes el token en los archivos del sitio. El acceso a Apps Script como **Anyone** es necesario para la conexión entre dominios, por lo que la seguridad de las operaciones depende del token.

## Desarrollo

Abre `index.html` en un navegador o usa cualquier servidor estático local. Los archivos de Apps Script se despliegan por separado en Google Apps Script.
