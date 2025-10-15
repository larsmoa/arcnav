import { AISProvider } from './aisProvider';
import { BoundingBox, Vessel, VesselFilter, CacheEntry } from '../../types/ais';

export class AISService {
  private provider: AISProvider;
  private cache: Map<string, CacheEntry> = new Map();
  private readonly cacheTTL = 60000; // 1 minute cache
  
  constructor(provider: AISProvider) {
    this.provider = provider;
  }
  
  async getVessels(
    bounds: BoundingBox,
    filters?: VesselFilter
  ): Promise<Vessel[]> {
    const cacheKey = this.getCacheKey(bounds);
    const cached = this.cache.get(cacheKey);
    
    // Return cached data if still fresh
    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return this.applyFilters(cached.vessels, filters);
    }
    
    // Fetch fresh data
    const vessels = await this.provider.getVesselsInBounds(bounds);
    
    // Update cache
    this.cache.set(cacheKey, {
      vessels,
      timestamp: Date.now(),
    });
    
    // Clean old cache entries (simple LRU)
    if (this.cache.size > 10) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }
    
    return this.applyFilters(vessels, filters);
  }
  
  private applyFilters(vessels: Vessel[], filters?: VesselFilter): Vessel[] {
    if (!filters) return vessels;
    
    return vessels.filter(vessel => {
      // Filter by ship type
      if (filters.shipType && vessel.shipType !== filters.shipType) {
        return false;
      }
      
      // Filter by name (case-insensitive partial match)
      if (filters.name) {
        const searchName = filters.name.toLowerCase();
        const vesselName = vessel.name.toLowerCase();
        if (!vesselName.includes(searchName)) {
          return false;
        }
      }
      
      // Filter by length
      if (filters.minLength && (!vessel.length || vessel.length < filters.minLength)) {
        return false;
      }
      if (filters.maxLength && (!vessel.length || vessel.length > filters.maxLength)) {
        return false;
      }
      
      // Filter by speed
      if (filters.minSpeed !== undefined && vessel.speed < filters.minSpeed) {
        return false;
      }
      if (filters.maxSpeed !== undefined && vessel.speed > filters.maxSpeed) {
        return false;
      }
      
      return true;
    });
  }
  
  private getCacheKey(bounds: BoundingBox): string {
    // Round to 2 decimal places for cache key
    return `${bounds.north.toFixed(2)},${bounds.south.toFixed(2)},${bounds.east.toFixed(2)},${bounds.west.toFixed(2)}`;
  }
  
  switchProvider(provider: AISProvider): void {
    this.provider = provider;
    this.cache.clear();
    console.log(`Switched AIS provider to: ${provider.getName()}`);
  }
  
  getProviderName(): string {
    return this.provider.getName();
  }
}

