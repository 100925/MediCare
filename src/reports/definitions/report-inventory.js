import { column, instant } from '../format.js';

export default {
  id: 'report-inventory',
  title: 'Uploaded report inventory',
  roles: ['patient', 'doctor'],
  description:
    'Locate uploaded documents across visible consultations by filename, doctor and appointment date.',
  empty: 'No matching records.',
  columns: [
    column('name', 'Document'),
    column('when', 'Appointment', instant),
    column('doctorName', 'Doctor'),
    column('patientName', 'Patient'),
  ],
  rows(data, now) {
    return data.visits
      .flatMap((visit) =>
        (visit.reports || []).map((file) => ({
          id: file.id,
          name: file.name,
          when: visit.when,
          doctorName: visit.doctorName,
          patientName: visit.patientName,
        })),
      )
      .sort((a, b) => Date.parse(b.when) - Date.parse(a.when));
  },
};
