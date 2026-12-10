export function uploadStatus(status) {
  if (status >= 200 && status < 300) {
    return { state: 'saved', message: 'Photo saved. You can close this screen.' };
  }

  return { state: 'error', message: 'Upload could not be confirmed. Keep this screen open.' };
}
