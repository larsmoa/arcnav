import { BoundingBox, Vessel, VesselDetails } from '../../types/ais';

export interface AISProvider {
  getName(): string;
  getVesselsInBounds(bounds: BoundingBox): Promise<Vessel[]>;
  getVesselDetails(mmsi: string): Promise<VesselDetails>;
}

