import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { locationService, UserLocation, GeolocationError } from '../../services/locationService';
import './LocationPrompt.css';

interface LocationPromptProps {
  onLocationReceived: (location: UserLocation) => void;
  onSkip: () => void;
}

export const LocationPrompt: React.FC<LocationPromptProps> = observer(({ 
  onLocationReceived, 
  onSkip 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCitySelection, setShowCitySelection] = useState(false);

  const handleRequestLocation = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const location = await locationService.getCurrentPosition();
      onLocationReceived(location);
    } catch (error) {
      const geoError = error as GeolocationError;
      setError(geoError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCitySelect = (city: any) => {
    const location = locationService.createLocationFromCoords(
      city.latitude,
      city.longitude,
      city.address
    );
    onLocationReceived(location);
  };

  const popularCities = locationService.getPopularCities();

  return (
    <div className="location-prompt">
      <div className="location-prompt-content">
        <div className="location-icon">📍</div>
        <h2>Определим ваше местоположение</h2>
        <p className="location-description">
          Для показа актуальных смен в вашем районе нам нужно знать ваше местоположение
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!showCitySelection && (
          <div className="location-actions">
            <button
              className="location-button primary"
              onClick={handleRequestLocation}
              disabled={isLoading}
            >
              {isLoading ? 'Определяем...' : '📍 Определить автоматически'}
            </button>

            <button
              className="location-button secondary"
              onClick={() => setShowCitySelection(true)}
              disabled={isLoading}
            >
              🏙️ Выбрать город
            </button>

            <button
              className="location-button tertiary"
              onClick={onSkip}
              disabled={isLoading}
            >
              Пропустить (показать Краснодар)
            </button>
          </div>
        )}

        {showCitySelection && (
          <div className="city-selection">
            <h3>Выберите ваш город:</h3>
            <div className="cities-grid">
              {popularCities.map((city) => (
                <button
                  key={city.name}
                  className="city-button"
                  onClick={() => handleCitySelect(city)}
                  disabled={isLoading}
                >
                  {city.name}
                </button>
              ))}
            </div>

            <button
              className="back-button"
              onClick={() => setShowCitySelection(false)}
              disabled={isLoading}
            >
              ← Назад
            </button>
          </div>
        )}
      </div>
    </div>
  );
});
