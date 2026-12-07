# Informe del proyecto: Juego estratégico por turnos

## 1. Descripción general

El proyecto consiste en el desarrollo de un videojuego estratégico por turnos utilizando JavaScript, p5.js y la biblioteca Quadrille. El juego se desarrolla en un tablero de 8 × 8 casillas y permite que dos jugadores controlen equipos de personajes con habilidades diferentes.

## 2. Desarrollo y funcionamiento

El proyecto se organizó en cuatro archivos:

- **index.html:** carga las bibliotecas y conecta los archivos JavaScript.
- **personajes.js:** contiene las clases de los personajes y obstáculos, sus características, puntos de vida, daño y reglas de movimiento y ataque.
- **sketch.js:** administra la lógica principal del juego, los turnos, las selecciones, los movimientos, los ataques y las condiciones de victoria.
- **interfaz.js:** contiene los elementos visuales del tablero y el panel lateral. Para el desarrollo de esta interfaz se utilizó apoyo de inteligencia artificial.

Cada personaje posee características y habilidades particulares, por lo que sus posibilidades de movimiento y ataque son diferentes. También se incorporaron obstáculos que impiden el paso y pueden bloquear los ataques.

El panel lateral permite consultar el turno actual, la información del personaje seleccionado, la vida de los integrantes de ambos equipos y los acontecimientos recientes.

Además, se implementó una condición de victoria sencilla: gana el jugador que conserve personajes cuando el equipo contrario haya sido eliminado por completo.

## 3. Tecnologías utilizadas

- **JavaScript:** desarrollo de la lógica y funcionamiento del juego.
- **p5.js:** creación del lienzo, interacción con el usuario y elementos gráficos.
- **p5.Quadrille:** construcción y administración de la cuadrícula y sus casillas.

## 4. Limitaciones del proyecto

No se lograron implementar dos características que se habían contemplado inicialmente:

- **Generación aleatoria de mapas:** el tablero utiliza una distribución fija de obstáculos y posiciones iniciales, por lo que no se generan mapas diferentes automáticamente.
- **Inteligencia artificial para el jugador 2:** el segundo jugador debe ser controlado manualmente por una persona. No se implementó un sistema que tome decisiones y realice movimientos automáticamente.

Estas características quedaron pendientes para futuras mejoras del proyecto.

## 5. Conclusión

Se desarrolló un juego estratégico funcional que incorpora programación orientada a objetos, clases heredadas, manejo de eventos, control de turnos y administración de un tablero mediante Quadrille. Se consiguió integrar diferentes habilidades para los personajes, obstáculos, indicadores de vida, un panel informativo y una condición de victoria.

Aunque no se completaron la generación aleatoria de mapas ni la inteligencia artificial para el segundo jugador, el proyecto cumple con la estructura principal de un juego por turnos y permite futuras ampliaciones.
