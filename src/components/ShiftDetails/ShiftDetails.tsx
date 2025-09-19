import React from 'react';
import { observer } from 'mobx-react-lite';
import { Shift } from '../../types/Shift';
import './ShiftDetails.css';

interface ShiftDetailsProps {
  shift: Shift;
  onBack: () => void;
}

export const ShiftDetails: React.FC<ShiftDetailsProps> = observer(({ shift, onBack }) => {
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr.split('.').reverse().join('-'));
    return date.toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getWorkersStatusText = (current: number, plan: number): string => {
    if (current >= plan) {
      return 'Набор завершен';
    }
    const needed = plan - current;
    return `Требуется еще ${needed} ${needed === 1 ? 'человек' : 'человека'}`;
  };

  const calculateWorkDuration = (start: string, end: string): string => {
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    
    let startMinutes = startHour * 60 + startMin;
    let endMinutes = endHour * 60 + endMin;
    
    if (endMinutes <= startMinutes) {
      endMinutes += 24 * 60;
    }
    
    const durationMinutes = endMinutes - startMinutes;
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    if (minutes === 0) {
      return `${hours} ${hours === 1 ? 'час' : hours < 5 ? 'часа' : 'часов'}`;
    }
    return `${hours} ч ${minutes} мин`;
  };

  return (
    <div className="shift-details">
      <div className="shift-details-header">
        <button className="back-button" onClick={onBack}>
          ← Назад к списку
        </button>
      </div>

      <div className="shift-details-content">
        <div className="company-section">
          <div className="company-header">
            <img
              src={shift.logo}
              alt={shift.companyName}
              className="company-logo-large"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="company-info-large">
              <h1 className="company-name-large">{shift.companyName}</h1>
              <div className="company-rating">
                {shift.customerRating && (
                  <div className="rating-large">
                    <span className="stars">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className={`star ${i < Math.floor(shift.customerRating!) ? 'filled' : ''}`}
                        >
                          ★
                        </span>
                      ))}
                    </span>
                    <span className="rating-value-large">{shift.customerRating}</span>
                  </div>
                )}
                <span className="reviews-count-large">{shift.customerFeedbacksCount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="work-info-section">
          <h2>Информация о работе</h2>
          <div className="work-type-large">
            <span className="work-type-label">Тип работы:</span>
            <span className="work-type-value">{shift.workTypes[0]?.name || 'Не указано'}</span>
          </div>
        </div>

        <div className="schedule-section">
          <h2>Расписание</h2>
          <div className="schedule-info">
            <div className="schedule-item">
              <span className="schedule-label">Дата:</span>
              <span className="schedule-value">{formatDate(shift.dateStartByCity)}</span>
            </div>
            <div className="schedule-item">
              <span className="schedule-label">Время:</span>
              <span className="schedule-value">
                {shift.timeStartByCity} - {shift.timeEndByCity}
              </span>
            </div>
            <div className="schedule-item">
              <span className="schedule-label">Продолжительность:</span>
              <span className="schedule-value">
                {calculateWorkDuration(shift.timeStartByCity, shift.timeEndByCity)}
              </span>
            </div>
          </div>
        </div>

        <div className="location-section">
          <h2>Местоположение</h2>
          <div className="location-info">
            <span className="address-large">{shift.address}</span>
          </div>
        </div>

        <div className="workers-section">
          <h2>Персонал</h2>
          <div className="workers-info">
            <div className="workers-stats">
              <div className="workers-stat">
                <span className="stat-value">{shift.currentWorkers}</span>
                <span className="stat-label">набрано</span>
              </div>
              <div className="workers-stat">
                <span className="stat-value">{shift.planWorkers}</span>
                <span className="stat-label">требуется</span>
              </div>
            </div>
            <div className={`workers-status-large ${shift.currentWorkers >= shift.planWorkers ? 'full' : 'available'}`}>
              {getWorkersStatusText(shift.currentWorkers, shift.planWorkers)}
            </div>
          </div>
        </div>

        <div className="payment-section">
          <h2>Оплата</h2>
          <div className="payment-info">
            <div className="main-price">
              <span className="price-value-large">{formatPrice(shift.priceWorker)} ₽</span>
              <span className="price-label-large">за смену</span>
            </div>
            {shift.bonusPriceWorker > 0 && (
              <div className="bonus-price">
                <span className="bonus-label">Бонус:</span>
                <span className="bonus-value">+{formatPrice(shift.bonusPriceWorker)} ₽</span>
              </div>
            )}
          </div>
        </div>

        {shift.isPromotionEnabled && (
          <div className="promotion-badge">
            🎉 Акционная смена
          </div>
        )}
      </div>
    </div>
  );
});
