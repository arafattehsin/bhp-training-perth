import { uploadStatus } from './upload-status.mjs';

const advance = document.querySelector('#advance');
const finalResponse = document.querySelector('#final-response');
const statusBox = document.querySelector('#status');
const responseBox = document.querySelector('#response');
let nextStep = 'first';

function reset() {
  nextStep = 'first';
  advance.textContent = 'Replay inspection upload';
  statusBox.dataset.state = 'ready';
  statusBox.textContent = 'Ready to replay the upload.';
  responseBox.textContent = 'No response yet.';
}

finalResponse.addEventListener('change', reset);
advance.addEventListener('click', async () => {
  advance.disabled = true;
  finalResponse.disabled = true;
  const first = nextStep === 'first';
  try {
    const record = first ? 'first-part' : finalResponse.value;
    const response = await fetch('/replay/' + record);
    const body = await response.json();
    responseBox.textContent = 'HTTP ' + response.status + ' ' + response.statusText + '\n\n' + JSON.stringify(body, null, 2);
    const result = uploadStatus(response.status);
    statusBox.dataset.state = result.state;
    statusBox.textContent = result.message;
    nextStep = first ? 'final' : 'first';
    advance.textContent = first ? 'Show final response' : 'Replay inspection upload';
  } catch {
    statusBox.dataset.state = 'error';
    statusBox.textContent = 'Could not read the replay. Check the local server and try again.';
    responseBox.textContent = 'No response available.';
  } finally {
    advance.disabled = false;
    finalResponse.disabled = false;
  }
});
