import React, { useEffect, useState } from 'react';
import { EVENT_INFO } from '../data/eventData';

function computeRemaining() {
  const now = Date.now();
  const primaryTarget = new Date(EVENT_INFO.targetIso).getTime();
  const isNextEdition = now >= primaryTarget;
  const targetMs = isNextEdition
    ? new Date(EVENT_INFO.fallbackIso).getTime()
    : primaryTarget;

  const diffMs = Math.max(0, targetMs - now);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isNextEdition };
}

function pad(num) {
  return String(num).padStart(2, '0');
}

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState(computeRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(computeRemaining());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const units = [
    { label: 'Days', value: pad(timeLeft.days) },
    { label: 'Hours', value: pad(timeLeft.hours) },
    { label: 'Minutes', value: pad(timeLeft.minutes) },
    { label: 'Seconds', value: pad(timeLeft.seconds) },
  ];

  return (
    <div className="countdown-panel" aria-label="Countdown to Race Day">
      <div className="countdown-meta">
        <span>
          {timeLeft.isNextEdition ? 'Next Annual Flag-Off' : 'Time Until Flag-Off'}
        </span>
        <span>
          {timeLeft.isNextEdition ? '28 Nov 2027 · 06:00 AM' : `${EVENT_INFO.dateLabel} · ${EVENT_INFO.firstFlagOff}`}
        </span>
      </div>
      <div className="countdown-grid">
        {units.map((unit) => (
          <div key={unit.label} className="countdown-box">
            <span className="countdown-num">{unit.value}</span>
            <span className="countdown-unit">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
