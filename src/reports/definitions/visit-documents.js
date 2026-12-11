import { column, instant } from '../format.js';

export default {
  id: 'visit-documents',
  title: 'Visit document index',
  roles: ['patient', 'doctor'],
  description:
    'Find uploaded reports by filename, visit time, patient and doctor.',
  empty: 'No documents have been uploaded to your visits.',
  columns: [
    column('name', 'Document'),
    column('when', 'Appointment', instant),
    column('patient', 'Patient'),
    column('doctor', 'Doctor'),
    column('status', 'Visit status'),
  ],
  rows(data, now) {
    return data.visits
      .flatMap((visit) => {
        return (visit.reports || []).map((report) => ({
          id: visit.id + '/' + report.id,
          name: report.name,
          when: visit.when,
          patient: visit.patientName,
          doctor: visit.doctorName,
          status: visit.status,
        }));
      })
      .sort(
        (a, b) =>
          Date.parse(b.when) - Date.parse(a.when) ||
          a.name.localeCompare(b.name),
      );
  },
};
