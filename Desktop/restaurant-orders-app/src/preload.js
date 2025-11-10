const { contextBridge } = require('electron');

// Exponer APIs seguras al frontend
contextBridge.exposeInMainWorld('electronAPI', {
  // Información de la plataforma
  platform: process.platform,
  
  // API para comunicación con el backend
  backendURL: 'http://localhost:3000',
  
  // Versión de la app
  appVersion: '1.0.0'
});