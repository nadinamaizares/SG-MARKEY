# Markey - Prototipo Interactivo de Ficha Única

Este repositorio contiene el prototipo interactivo (Single Page Application) diseñado para simplificar el proceso de carga de normas operativas en **Markey** (Sanatorio Güemes).

## 🚀 Propuestas de Mejora Implementadas

### 1. Propuesta A: Ficha Única de Cobertura (Consolidación)
- Unifica las 4 rutas dispersas actuales en una sola vista centralizada.
- Barra lateral de navegación contextual para datos de cobertura, planes, mensajes y autorizaciones.
- Diferenciación visual explícita de destinatarios:
  - **Público Administrativo (Admisión):** Alertas en color azul.
  - **Público Paciente (Turnos):** Alertas en color verde.
- Edición rápida de planes con mecanismo de auto-guardado al perder el foco (evento *blur*).

### 2. Propuesta B: Configuración Simplificada por Prestación
- Reduce el flujo de 14 pasos a **1 sola pantalla modal interactiva**.
- Selección múltiple de prestaciones (permite asignar la misma regla a varias prácticas simultáneamente).
- Toggles rápidos para activar bloqueos de turnos o admisiones de manera intuitiva.

---

## 🛠️ Tecnologías Utilizadas

- **HTML5** (Estructura semántica)
- **Vanilla CSS3** (Estética premium adaptada a la paleta institucional de Sanatorio Güemes: azul marino, gris carbón y naranja)
- **Vanilla JavaScript** (Gestión de estado y eventos)
- **FontAwesome & Google Fonts (Inter)** (Iconografía y tipografía)
- **localStorage** (Simulación de persistencia de datos en el navegador)

---

## 💻 Cómo Ejecutar Localmente

Dado que es un desarrollo estático estándar, no requiere compilación ni dependencias:

1. Clona el repositorio:
   ```bash
   git clone https://github.com/nadinamaizares/SG-MARKEY.git
   ```
2. Abre el archivo `index.html` en cualquier navegador web (Chrome, Edge, Firefox, etc.).
