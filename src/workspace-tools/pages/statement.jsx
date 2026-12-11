import React, { useId, useState } from 'react';
import { money, time } from '../../api.js';
import {
  createStatement,
  statementPatients,
  statementPeriods,
} from '../billing/statement.js';

function Statement({ data }) {
  const titleId = useId();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [period, setPeriod] = useState('');
  const patients = statementPatients(data.visits);
  const patient = data.user.role === 'patient' ? data.user.id : selectedPatient;
  const visits = data.visits.filter((visit) => visit.patient === patient);
  const periods = statementPeriods(visits);
  const currentPeriod = periods.includes(period) ? period : '';
  const statement = createStatement(visits, patient, currentPeriod);
  const name =
    patients.find((item) => item.id === patient)?.name || data.user.name;
  return (
    <>
      {data.user.role === 'admin' && (
        <label>
          Patient account
          <select
            value={patient}
            onChange={(event) => {
              setSelectedPatient(event.target.value);
              setPeriod('');
            }}
          >
            <option value="">Choose a patient</option>
            {patients.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.id}
              </option>
            ))}
          </select>
        </label>
      )}
      {data.user.role === 'admin' && !patient && (
        <p role="status">
          {patients.length
            ? 'Select a patient to view their invoices.'
            : 'No patient invoices have been issued.'}
        </p>
      )}
      {patient && (
        <>
          <label>
            Invoice period
            <select
              value={currentPeriod}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="">All invoice periods</option>
              {periods.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <section aria-labelledby={titleId}>
            <h3 id={titleId}>Account statement · {name}</h3>
            <p>{currentPeriod || 'All periods'}</p>
            {statement.items.length ? (
              <>
                <dl>
                  <dt>Total billed</dt>
                  <dd>{money(statement.billed)}</dd>
                  <dt>Payments received</dt>
                  <dd>{money(statement.paid)}</dd>
                  <dt>Balance due</dt>
                  <dd>{money(statement.outstanding)}</dd>
                </dl>
                <div className="tablewrap">
                  <table>
                    <caption>Invoice transactions</caption>
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Issued</th>
                        <th>Consultation</th>
                        <th>Doctor</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statement.items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.number}</td>
                          <td>{time(item.issued)}</td>
                          <td>{time(item.appointment)}</td>
                          <td>{item.doctor}</td>
                          <td>{money(item.fee)}</td>
                          <td>{item.paid ? 'Paid' : 'Due'}</td>
                          <td>{money(item.due)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p>No invoices in this period.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}

export default {
  id: 'statement',
  title: 'Patient account statement',
  roles: ['patient', 'admin'],
  Screen: Statement,
};
