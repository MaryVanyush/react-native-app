export interface UserLocation {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp: number;
}

export interface GeolocationError {
  code: number;
  message: string;
}

const LOCATION_STORAGE_KEY = 'user_location';
const LOCATION_CACHE_DURATION = 30 * 60 * 1000;

class LocationService {
  async getCurrentPosition(): Promise<UserLocation> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject({
          code: 0,
          message: 'Геолокация не поддерживается браузером'
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: UserLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: Date.now()
          };
          
          this.saveLocationToStorage(location);
          resolve(location);
        },
        (error) => {
          let errorMessage = 'Не удалось получить местоположение';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Доступ к геолокации запрещен';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Информация о местоположении недоступна';
              break;
            case error.TIMEOUT:
              errorMessage = 'Время ожидания геолокации истекло';
              break;
          }

          reject({
            code: error.code,
            message: errorMessage
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    });
  }

  saveLocationToStorage(location: UserLocation): void {
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    } catch (error) {
      console.warn('Could not save location to localStorage:', error);
    }
  }

  getLocationFromStorage(): UserLocation | null {
    try {
      const stored = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (!stored) return null;

      const location: UserLocation = JSON.parse(stored);
      
      if (Date.now() - location.timestamp > LOCATION_CACHE_DURATION) {
        this.clearLocationFromStorage();
        return null;
      }

      return location;
    } catch (error) {
      console.warn('Could not get location from localStorage:', error);
      return null;
    }
  }

  clearLocationFromStorage(): void {
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    } catch (error) {
      console.warn('Could not clear location from localStorage:', error);
    }
  }

  createLocationFromCoords(latitude: number, longitude: number, address?: string): UserLocation {
    const location: UserLocation = {
      latitude,
      longitude,
      address,
      timestamp: Date.now()
    };
    
    this.saveLocationToStorage(location);
    return location;
  }

  isGeolocationAvailable(): boolean {
    return 'geolocation' in navigator;
  }

  async checkGeolocationPermission(): Promise<PermissionState> {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        return result.state;
      } catch (error) {
        console.warn('Could not check geolocation permission:', error);
        return 'prompt';
      }
    }
    return 'prompt';
  }

  getPopularCities() {
    return [
      { name: 'Москва', latitude: 55.7558, longitude: 37.6176, address: 'Москва, Россия' },
      { name: 'Санкт-Петербург', latitude: 59.9311, longitude: 30.3609, address: 'Санкт-Петербург, Россия' },
      { name: 'Краснодар', latitude: 45.0392, longitude: 38.9872, address: 'Краснодар, Россия' },
      { name: 'Екатеринбург', latitude: 56.8431, longitude: 60.6454, address: 'Екатеринбург, Россия' },
      { name: 'Новосибирск', latitude: 55.0084, longitude: 82.9357, address: 'Новосибирск, Россия' },
      { name: 'Казань', latitude: 55.8304, longitude: 49.0661, address: 'Казань, Россия' },
      { name: 'Нижний Новгород', latitude: 56.2965, longitude: 43.9361, address: 'Нижний Новгород, Россия' },
      { name: 'Челябинск', latitude: 55.1644, longitude: 61.4368, address: 'Челябинск, Россия' },
    ];
  }

  getDefaultLocation(): UserLocation {
    return {
      latitude: 45.039268,
      longitude: 38.987221,
      address: 'Краснодар, Россия',
      timestamp: Date.now()
    };
  }
}

export const locationService = new LocationService();
