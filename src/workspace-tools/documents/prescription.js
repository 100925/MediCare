export function completedPrescriptions(visits) {
  return visits
    .filter(
      (visit) =>
        visit.status === 'Completed' &&
        typeof visit.prescription === 'string' &&
        visit.prescription.trim().length > 0,
    )
    .sort((a, b) => Date.parse(b.when) - Date.parse(a.when));
}

export function prescriptionDocument(visit, includeNotes) {
  if (!visit || visit.status !== 'Completed' || !visit.prescription?.trim())
    return null;
  const sections = [
    {
      id: 'prescription',
      title: 'Prescription and follow-up',
      text: visit.prescription,
    },
  ];
  if (includeNotes && typeof visit.notes === 'string' && visit.notes.trim()) {
    sections.push({ id: 'notes', title: 'Visit notes', text: visit.notes });
  }
  return {
    reference: visit.id,
    patient: visit.patientName,
    doctor: visit.doctorName,
    when: visit.when,
    sections,
  };
}
