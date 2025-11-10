const { app, BrowserWindow } = require('electron');
const path = require('path');
const express = require('express');

// Importar el servidor backend
const startBackendServer = require('./src/backend/server');

let mainWindow;
let backendServer;

// Crear ventana principal
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'src', 'preload.js')
    },
    icon: path.join(__dirname, 'build', 'icon.png')
  });

  // Cargar la página principal
  mainWindow.loadFile(path.join(__dirname, 'src', 'frontend', 'index.html'));

  // Abrir DevTools en modo desarrollo
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  // Evento cuando se cierra la ventana
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Inicializar la aplicación
app.whenReady().then(() => {
  // Iniciar servidor backend
  backendServer = startBackendServer();
  
  // Crear ventana principal
  createWindow();

  // En macOS, recrear ventana si se activa y no hay ventanas abiertas
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Cerrar la app cuando todas las ventanas estén cerradas (excepto en macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Cerrar servidor backend
    if (backendServer) {
      backendServer.close();
    }
    app.quit();
  }
});

// Cerrar el servidor backend al salir
app.on('before-quit', () => {
  if (backendServer) {
    backendServer.close();
  }
});