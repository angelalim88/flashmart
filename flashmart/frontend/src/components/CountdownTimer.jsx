import React, { useState, useEffect } from 'react';

function CountdownTimer({ endTime, onExpire }) {
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
    const [isExpired, setIsExpired] = useState(false);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date().getTime();
            const end = new Date(endTime).getTime();
            const difference = end - now;

            if (difference <= 0) {
                setIsExpired(true);
                if (onExpire) onExpire();
                return { hours: 0, minutes: 0, seconds: 0 };
            }

            return {
                hours: Math.floor(difference / (1000 * 60 * 60)),
                minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((difference % (1000 * 60)) / 1000)
            };
        };

        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [endTime, onExpire]);

    if (isExpired) {
        return <div className="countdown" style={{ color: '#999' }}>EXPIRED</div>;
    }

    return (
        <div className="countdown">
            <div className="countdown-item">
                <span className="countdown-value">{String(timeLeft.hours).padStart(2, '0')}</span>
                <span className="countdown-label">HRS</span>
            </div>
            <span style={{ fontSize: '24px', color: 'var(--primary-orange)' }}>:</span>
            <div className="countdown-item">
                <span className="countdown-value">{String(timeLeft.minutes).padStart(2, '0')}</span>
                <span className="countdown-label">MINS</span>
            </div>
            <span style={{ fontSize: '24px', color: 'var(--primary-orange)' }}>:</span>
            <div className="countdown-item">
                <span className="countdown-value">{String(timeLeft.seconds).padStart(2, '0')}</span>
                <span className="countdown-label">SECS</span>
            </div>
        </div>
    );
}

export default CountdownTimer;
