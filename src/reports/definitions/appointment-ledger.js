import { column, currency, instant } from '../format.js';

export default {
  id: 'appointment-ledger',
  title: 'Appointment ledger',
  roles: ['patient', 'doctor', 'admin'],
  description:
    'Appointments in chronological order with the consultation fee agreed at booking.',
  empty: 'No appointments have been recorded.',
  columns: [
    column('when', 'Appointment time', instant),
    column('doctor', 'Doctor'),
    column('patient', 'Patient'),
    column('status', 'Booking status'),
    column('fee', 'Booked fee', currency),
  ],
  rows({ visits }) {
    return visits
      .map((visit) => ({
        id: visit.id,
        when: visit.when,
        doctor: visit.doctorName,
        patient: visit.patientName,
        status: visit.status,
        fee: visit.fee,
      }))
      .sort((left, right) => Date.parse(left.when) - Date.parse(right.when));
  },
};
