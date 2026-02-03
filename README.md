# Frutástico - Dashboard de Inventario

Sistema de gestión de inventario para frutería desarrollado con **React + TypeScript + Ant Design**.

---

## Requisitos

- **Node.js** v18 o superior
- **npm** v9 o superior

> Si no los tienes, descarga Node.js desde [nodejs.org](https://nodejs.org/) (versión LTS). El npm viene incluido.

---

## Instalación

Abre una terminal en la carpeta del proyecto (donde está el `package.json`) \fruteria-dashboard y ejecuta:

```bash
npm install
```

Esto descarga todas las dependencias necesarias. Puede tardar 2-5 minutos.

---

## Correr el Proyecto

Este proyecto necesita **dos terminales abiertas** al mismo tiempo.

**Terminal 1 — Backend (JSON Server):**

```bash
npm run server
```

Espera hasta ver `JSON Server started on PORT: 3001`. **No cierres esta terminal.**

---

**Terminal 2 — Frontend (React + Vite):**

```bash
npm run dev
```

Espera hasta ver `Local: http://localhost:5173/`

---

**Listo.** Abre tu navegador y ve a **http://localhost:5173** 🎉

---

## Detener el proyecto

En cada terminal presiona `Ctrl + C` (Windows/Linux) o `Cmd + C` (Mac).

**------------------Resumen de comandos--------------**
# Instalar dependencias
npm install

# Iniciar backend (puerto 3001)
npm run server

# Iniciar frontend (puerto 5173)
npm run dev

# Construir para producción
npm run build

# Vista previa de producción
npm run preview