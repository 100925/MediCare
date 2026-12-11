import React, { useState } from 'react';
import { time } from '../../api.js';
import PrintDocument from '../documents/PrintDocument.jsx';
import {
  completedPrescriptions,
  prescriptionDocument,
} from '../documents/prescription.js';

function Prescription({ data }) {
  const [selected, setSelected] = useState('');
  const [includeNotes, setIncludeNotes] = useState(false);
  const visits = completedPrescriptions(data.visits);
  const visit = visits.find((item) => item.id === selected) || visits[0];
  const record = prescriptionDocument(visit, includeNotes);
  if (!record) return <p>No completed prescriptions are available.</p>;
  return (
    <>
      <label>
        Completed visit
        <select
          value={record.reference}
          onChange={(event) => {
            setSelected(event.target.value);
            setIncludeNotes(false);
          }}
        >
          {visits.map((item) => (
            <option key={item.id} value={item.id}>
              {time(item.when)} · {item.patientName} · {item.doctorName}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={includeNotes}
          onChange={(event) => setIncludeNotes(event.target.checked)}
        />
        Include visit notes
      </label>
      <PrintDocument
        title="Consultation prescription"
        subtitle={time(record.when)}
      >
        <dl>
          <dt>Patient</dt>
          <dd>{record.patient}</dd>
          <dt>Prescribing doctor</dt>
          <dd>{record.doctor}</dd>
          <dt>Visit reference</dt>
          <dd>{record.reference}</dd>
        </dl>
        {record.sections.map((section) => (
          <section key={section.id}>
            <h3>{section.title}</h3>
            <p>{section.text}</p>
          </section>
        ))}
      </PrintDocument>
    </>
  );
}

export default {
  id: 'print-prescription',
  title: 'Print a prescription',
  roles: ['patient', 'doctor'],
  Screen: Prescription,
};
