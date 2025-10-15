export interface TrackedVessel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  speed: number; // knots
  heading: number; // degrees
  type: string;
  historicalPath: [number, number][]; // Past positions
  projectedPaths: {
    hours3: [number, number][];
    hours6: [number, number][];
    hours12: [number, number][];
    hours24: [number, number][];
  };
}

