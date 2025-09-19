import { Shift, ShiftsResponse } from '../types/Shift';

class ApiService {
  private readonly baseUrl = 'https://mobile.handswork.pro/api';

  async getShifts(latitude: number, longitude: number): Promise<Shift[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/shifts/map-list-unauthorized?latitude=${latitude}&longitude=${longitude}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ShiftsResponse = await response.json();
      
      if (data.status !== 200) {
        throw new Error('Ошибка получения данных от сервера');
      }

      return data.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Неизвестная ошибка при загрузке данных');
    }
  }
}

export const apiService = new ApiService();
