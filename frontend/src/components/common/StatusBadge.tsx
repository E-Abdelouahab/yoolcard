import React from 'react';
import './StatusBadge.css';

interface StatusBadgeProps {
    status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
    let className = 'status-badge';

    switch (status) {
        case 'active':
            className += ' status-active';
            break;
        case 'inactive':
        case 'suspended':
            className += ' status-warning';
            break;
        case 'banned':
        case 'expired':
            className += ' status-error';
            break;
        default:
            className += ' status-default';
    }

    return (
        <span className={className}>
            {status}
        </span>
    );
};

export default StatusBadge;
