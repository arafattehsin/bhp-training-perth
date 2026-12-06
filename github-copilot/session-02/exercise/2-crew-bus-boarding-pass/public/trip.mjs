export const scheduledStop = 'Admin Gate';
export const diversionStops = ['Workshop Gate', 'Stores Gate'];

export function activeStop(trip) {
  return trip.reassignedStop ?? trip.scheduledStop;
}
