# POKÉDEX PRO 2026 - README

=========================================
## RESUMEN DEL PROYECTO
Pokédex PRO es un ecosistema web "Full-Stack". Este software simula un sistema de gestión de Pokémon real, permitiéndote explorar, capturar, entrenar e intercambiar Pokémon con un bot a través de interfaces reactivas de gran velocidad.

## TECNOLOGÍAS INTEGRADAS
* **Frontend:** React, HTML5, CSS3, TailwindCSS, Vite.
* **Backend:** Node.js, Express.js.
* **Base de Datos:** MySQL interconectada bajo promesas (mysql2).
* **Integración Externa:** PokeAPI global estandarizada V2.

## FUNCIONES PRINCIPALES
1. 📊 **Pokédex DB:** Vista de la información residente en tu servidor de datos.
2. 🌍 **Pokédex Global:** Navegador del top 1000 del archivo histórico externo (PokeAPI).
3. ⚔️ **Mi Equipo:** Administrador en el que puedes entrenar a tus monstruos para simular subidas de niveles, aumento progresivo de estados genéricos y posibles evoluciones.
4. 🏆 **Salón de la Fama:** Vista rápida de la tabla competitiva del servidor liderada por la fuerza de los stats sumados.
5. 🔍 **Búsqueda Optimizada:** Buscador mediante parámetros de índices optimizados de MySQL que miden el rendimiento global de la consulta.
6. 🔄 **Mesa de Intercambio:** Entorno que involucra algoritmos por Transacciones Atómicas (START TRANSACTION) para el cambio seguro de entrenadores usando SQL, y aprovisionamiento orgánico automatizado de Pokémon mediante Randomización de ID's.

## INSTALACIÓN Y EJECUCIÓN (Modo Desarrollador)

Para poder lanzar el servidor debes haber inicializado previamente XAMPP / MySQL.

PASO 1 (Backend):
-------------------
1. cd backend
2. npm install
3. Inicia el servidor de datos utilizando el archivo `npm start` (Se conectará al puerto 3001).

PASO 2 (Frontend):
-------------------
1. cd frontend
2. Asegurate de instalar los paquetes cliente con `npm install`
3. Usa `npm run dev` para pre-renderizar y levantar el portal en el puerto que habilita Vite por defecto (Ej: Localhost:5173).
