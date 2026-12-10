// Keyboard mapping only: physical keys become one action name, and the game decides what that
// action means on the title, the map or an encounter. Key repeat is ignored for turn actions.

const MOVE = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

const CHOICE = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };

export function createInput(handle) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (MOVE[event.code]) {
      event.preventDefault();
      handle(MOVE[event.code]);
      return;
    }
    if (event.code in CHOICE) {
      event.preventDefault();
      handle(`choice${CHOICE[event.code]}`);
      return;
    }
    if (event.code === 'KeyE') {
      event.preventDefault();
      handle('interact');
    } else if (event.code === 'KeyR') {
      event.preventDefault();
      handle('restart');
    } else if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      handle(event.code === 'Enter' ? 'start' : 'space');
    }
  });
}
