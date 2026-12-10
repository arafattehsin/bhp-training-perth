export const siteZone = 'Australia/Perth';
export const replayClock = '2026-11-24T23:40:00+08:00';

export function inboundTrains(delayed) {
  return [
    { id: 'A17', planned: '2026-11-24T23:50:00+08:00', revised: delayed ? '2026-11-25T00:15:00+08:00' : null },
    { id: 'B04', planned: '2026-11-24T23:55:00+08:00', revised: null }
  ];
}

export function arrivalTime(train) {
  return train.revised ?? train.planned;
}
