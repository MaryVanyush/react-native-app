import { makeAutoObservable } from 'mobx';
import { Shift } from '../types/Shift';
import { apiService } from '../services/apiService';
import { locationService, UserLocation } from '../services/locationService';

export class ShiftStore {
  shifts: Shift[] = [];
  selectedShift: Shift | null = null;
  loading = false;
  error: string | null = null;
  userLocation: UserLocation | null = null;
  needsLocationPermission = true;

  constructor() {
    makeAutoObservable(this);
  }

  setLoading(loading: boolean) {
    this.loading = loading;
  }

  setError(error: string | null) {
    this.error = error;
  }

  setUserLocation(location: UserLocation) {
    this.userLocation = location;
    this.needsLocationPermission = false;
  }

  setNeedsLocationPermission(needs: boolean) {
    this.needsLocationPermission = needs;
  }

  useDefaultLocation() {
    this.userLocation = locationService.getDefaultLocation();
    this.needsLocationPermission = false;
  }

  checkSavedLocation(): boolean {
    const savedLocation = locationService.getLocationFromStorage();
    if (savedLocation) {
      this.userLocation = savedLocation;
      this.needsLocationPermission = false;
      return true;
    }
    return false;
  }

  setShifts(shifts: Shift[]) {
    this.shifts = shifts;
  }

  setSelectedShift(shift: Shift | null) {
    this.selectedShift = shift;
  }

  async fetchShifts(): Promise<void> {
    const location = this.userLocation || locationService.getDefaultLocation();

    this.setLoading(true);
    this.setError(null);

    try {
      const shifts = await apiService.getShifts(
        location.latitude,
        location.longitude
      );
      this.setShifts(shifts);
    } catch (error) {
      this.setError(error instanceof Error ? error.message : 'Ошибка загрузки данных');
    } finally {
      this.setLoading(false);
    }
  }

  selectShiftById(id: string) {
    const shift = this.shifts.find(s => s.id === id);
    this.setSelectedShift(shift || null);
  }
}

export const shiftStore = new ShiftStore();
