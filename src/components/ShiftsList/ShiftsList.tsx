import React from 'react';
import { observer } from 'mobx-react-lite';
import { Shift } from '../../types/Shift';
import './ShiftsList.css';

interface ShiftsListProps {
  shifts: Shift[];
  onShiftSelect: (shift: Shift) => void;
}

export const ShiftsList: React.FC<ShiftsListProps> = observer(({ shifts, onShiftSelect }) => {
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr.split('.').reverse().join('-'));
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long'
    });
  };

  const getWorkersStatus = (current: number, plan: number): { text: string; className: string } => {
    if (current >= plan) {
      return { text: 'Набор завершен', className: 'workers-status-full' };
    }
    const needed = plan - current;
    return { 
      text: `Требуется: ${needed}`, 
      className: 'workers-status-available' 
    };
  };

  if (shifts.length === 0) {
    return (
      <div className="shifts-list-empty">
        <p>В вашем регионе нет доступных смен</p>
      </div>
    );
  }

  return (
    <div className="shifts-list">
      {shifts.map((shift) => {
        const workersStatus = getWorkersStatus(shift.currentWorkers, shift.planWorkers);
        
        return (
          <div
            key={shift.id}
            className="shift-card"
            onClick={() => onShiftSelect(shift)}
          >
            <div className="shift-card-header">
              <img
                src={shift.logo}
                alt={shift.companyName}
                className="company-logo"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="company-info">
                <h3 className="company-name">{shift.companyName}</h3>
                <div className="shift-rating">
                  {shift.customerRating && (
                    <div className="rating">
                      <span className="rating-value">★ {shift.customerRating}</span>
                    </div>
                  )}
                  <span className="reviews-count">{shift.customerFeedbacksCount}</span>
                </div>
              </div>
            </div>

            <div className="shift-details">
              <div className="work-type">
                <span className="work-type-name">
                  {shift.workTypes[0]?.name || 'Не указано'}
                </span>
              </div>

              <div className="shift-time">
                <span className="date">{formatDate(shift.dateStartByCity)}</span>
                <span className="time">
                  {shift.timeStartByCity} - {shift.timeEndByCity}
                </span>
              </div>

              <div className="shift-location">
                <span className="address">{shift.address}</span>
              </div>

              <div className="shift-footer">
                <div className="price">
                  <span className="price-value">{formatPrice(shift.priceWorker)} ₽</span>
                  <span className="price-label">за смену</span>
                </div>
                <div className={`workers-status ${workersStatus.className}`}>
                  {workersStatus.text}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});
