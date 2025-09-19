import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { shiftStore } from './stores/ShiftStore';
import { ShiftsList } from './components/ShiftsList/ShiftsList';
import { ShiftDetails } from './components/ShiftDetails/ShiftDetails';
import { LoadingSpinner } from './components/LoadingSpinner/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage/ErrorMessage';
import { LocationPrompt } from './components/LocationPrompt/LocationPrompt';
import { UserLocation } from './services/locationService';
import './App.css';

type AppScreen = 'list' | 'details';

export const App: React.FC = observer(() => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('list');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    setIsInitializing(true);
    shiftStore.setError(null);
    
    const hasSavedLocation = shiftStore.checkSavedLocation();
    
    if (hasSavedLocation) {
      await shiftStore.fetchShifts();
      setIsInitializing(false);
    } else {
      setIsInitializing(false);
    }
  };

  const handleLocationReceived = async (location: UserLocation) => {
    shiftStore.setUserLocation(location);
    setIsInitializing(true);
    await shiftStore.fetchShifts();
    setIsInitializing(false);
  };

  const handleLocationSkipped = async () => {
    shiftStore.useDefaultLocation();
    setIsInitializing(true);
    await shiftStore.fetchShifts();
    setIsInitializing(false);
  };

  const handleShiftSelect = (shift: any) => {
    shiftStore.setSelectedShift(shift);
    setCurrentScreen('details');
  };

  const handleBackToList = () => {
    setCurrentScreen('list');
    shiftStore.setSelectedShift(null);
  };

  const handleRetry = () => {
    initializeApp();
  };

  if (shiftStore.needsLocationPermission && !isInitializing) {
    return (
      <LocationPrompt
        onLocationReceived={handleLocationReceived}
        onSkip={handleLocationSkipped}
      />
    );
  }

  if (isInitializing) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>Смены для подработки</h1>
        </header>
        <main className="app-main">
          <LoadingSpinner message="Загружаем смены..." />
        </main>
      </div>
    );
  }

  if (shiftStore.error) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>Смены для подработки</h1>
        </header>
        <main className="app-main">
          <ErrorMessage message={shiftStore.error} onRetry={handleRetry} />
        </main>
      </div>
    );
  }

  if (currentScreen === 'details' && shiftStore.selectedShift) {
    return (
      <div className="app">
        <ShiftDetails 
          shift={shiftStore.selectedShift} 
          onBack={handleBackToList} 
        />
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Смены для подработки</h1>
        <p className="location-info">
          📍 {shiftStore.userLocation?.address || 'Краснодар, Россия'}
        </p>
      </header>
      <main className="app-main">
        {shiftStore.loading ? (
          <LoadingSpinner message="Загружаем смены..." />
        ) : (
          <ShiftsList 
            shifts={shiftStore.shifts} 
            onShiftSelect={handleShiftSelect}
          />
        )}
      </main>
    </div>
  );
});
