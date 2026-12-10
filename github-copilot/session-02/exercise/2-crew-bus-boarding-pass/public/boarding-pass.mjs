export function boardingPass(trip) {
  return {
    boardAt: 'Board at ' + trip.scheduledStop,
    previous: ''
  };
}
