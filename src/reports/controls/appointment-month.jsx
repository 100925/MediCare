import React from 'react';
import AppointmentMonth from '../../calendar/AppointmentMonth.jsx';

export default {
  id: 'appointment-month',
  order: 70,
  supports: (report) => report.id === 'appointment-ledger',
  Panel({ view }) {
    return <AppointmentMonth rows={view.rows} />;
  },
};
