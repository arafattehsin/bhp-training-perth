import { activeStop, diversionStops, scheduledStop } from './trip.mjs';
import { boardingPass } from './boarding-pass.mjs';

const form = document.querySelector('#dispatch');
const destination = document.querySelector('#destination');
const board = document.querySelector('#board-stop');
const pass = document.querySelector('#pass-stop');
const previous = document.querySelector('#previous-stop');
const key = 'crew-bus:reassigned-stop';

for (const stop of diversionStops) destination.add(new Option(stop, stop));

function render() {
  const saved = sessionStorage.getItem(key);
  const trip = { scheduledStop, reassignedStop: diversionStops.includes(saved) ? saved : null };
  const ticket = boardingPass(trip);
  board.textContent = activeStop(trip);
  pass.textContent = ticket.boardAt;
  previous.textContent = ticket.previous;
  previous.hidden = !ticket.previous;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  sessionStorage.setItem(key, destination.value);
  render();
});

document.querySelector('#reset').addEventListener('click', () => {
  sessionStorage.removeItem(key);
  destination.selectedIndex = 0;
  render();
});

render();
