import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, money, time } from './api';
import './style.css';
import Reports from './reports/Reports.jsx';
import Tools from './workspace-tools/Tools.jsx';

function Brand() {
  return (
    <div className="brand">
      <b aria-hidden="true">✚</b> MediCare
    </div>
  );
}
function Input({ label, ...props }) {
  return (
    <label>
      {label}
      <input required {...props} />
    </label>
  );
}
function Form({ action, children, button }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        setError('');
        try {
          await action(Object.fromEntries(new FormData(form)));
          form.reset();
        } catch (err) {
          setError(err.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={busy}>{busy ? 'Saving…' : button}</button>
    </form>
  );
}
function Auth({ onLogin }) {
  const [register, setRegister] = useState(false),
    [demo, setDemo] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api('health')
      .then((x) => setDemo(x.demo))
      .catch(() =>
        setError('Cannot reach the API. Check that the server is running.'),
      );
  }, []);
  async function login(data) {
    const result = await api('login', data);
    sessionStorage.setItem('medicare-token', result.token);
    onLogin();
  }
  return (
    <main className="auth">
      <section className="intro">
        <Brand />
        <div>
          <p className="eyebrow">Hospital workspace</p>
          <h1>
            Care, one visit
            <br />
            at a time.
          </h1>
          <p>Appointments, visit records and billing for your care team.</p>
        </div>
        <small>Fictional patient data only</small>
      </section>
      <section className="login">
        <p className="eyebrow">Account access</p>
        <h2>{register ? 'Create patient account' : 'Welcome back'}</h2>
        <Form
          key={String(register)}
          button={register ? 'Create account' : 'Sign in'}
          action={async (d) => {
            if (register) await api('register', d);
            await login(d);
          }}
        >
          {register && <Input name="name" label="Full name" maxLength="80" />}
          <Input
            name="email"
            type="email"
            label="Email address"
            autoComplete="email"
          />
          <Input
            name="password"
            type="password"
            label="Password"
            autoComplete={register ? 'new-password' : 'current-password'}
            minLength={register ? 10 : 1}
          />
        </Form>
        <button className="link" onClick={() => setRegister(!register)}>
          {register ? 'Return to sign in' : 'Register as a patient'}
        </button>
        {demo && (
          <div className="demo">
            <h3>Explore a demo account</h3>
            <div className="actions">
              {['patient', 'doctor', 'admin'].map((role) => (
                <button
                  key={role}
                  disabled={busy}
                  className="secondary capitalize"
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await login({
                        email: role + '@medicare.test',
                        password: 'MediCareDemo1!',
                      });
                    } catch (e) {
                      setError(e.message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}

function Directory({ data, mutate }) {
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');

  const specialties = [
    ...new Set(data.doctors.map((doctor) => doctor.specialty).filter(Boolean)),
  ].sort((left, right) => left.localeCompare(right));

  const query = search.trim().toLowerCase();

  const docs = data.doctors.filter((doctor) => {
    const matchesText = (doctor.name + ' ' + (doctor.specialty || ''))
      .toLowerCase()
      .includes(query);

    return matchesText && (!specialty || doctor.specialty === specialty);
  });

  return (
    <>
      <label>
        Filter by specialty
        <select
          value={specialty}
          onChange={(event) => setSpecialty(event.target.value)}
        >
          <option value="">All specialties</option>
          {specialties.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <label className="search">
        Search doctors or specialties
        <input
          type="search"
          value={search}
          placeholder="e.g. General medicine"
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      <div className="cards">
        {docs.map((d) => (
          <article key={d.id}>
            <p className="eyebrow">{d.specialty}</p>
            <h3>{d.name}</h3>

            <p>
              {money(d.fee)} consultation ·{' '}
              {d.rating ? '★ ' + d.rating : 'Awaiting reviews'}
            </p>

            <div className="slots">
              {data.slots
                .filter((s) => s.doctor === d.id && s.open)
                .map((s) => (
                  <Action
                    key={s.id}
                    label={time(s.when)}
                    run={() =>
                      mutate('book', { slot: s.id }, 'Appointment booked.')
                    }
                  />
                ))}
            </div>

            {!data.slots.some((s) => s.doctor === d.id && s.open) && (
              <small>No open slots.</small>
            )}
          </article>
        ))}
      </div>

      {!docs.length && <p>No doctors match your search.</p>}
    </>
  );
}

function Action({ run, label }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  return (
    <span>
      <button
        className="secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError('');
          try {
            await run();
          } catch (e) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'Working…' : label}
      </button>
      {error && (
        <small className="error" role="alert">
          {error}
        </small>
      )}
    </span>
  );
}
function Availability({ data, mutate }) {
  const slots = data.slots.filter((s) => s.doctor === data.user.id);
  return (
    <>
      <article>
        <h3>Add a 30-minute slot</h3>
        <Form
          button="Publish slot"
          action={(d) =>
            mutate(
              'slots',
              { when: new Date(d.when).toISOString() },
              'Time slot published.',
            )
          }
        >
          <Input
            label="Start time (local time, :00 or :30)"
            type="datetime-local"
            step="1800"
            name="when"
          />
        </Form>
      </article>
      <h3 className="sectionTitle">Upcoming availability</h3>
      {slots.map((s) => (
        <article className="row" key={s.id}>
          <strong>{time(s.when)}</strong>
          <Action
            label={s.open ? 'Close slot' : 'Reopen slot'}
            run={() =>
              mutate(
                'availability',
                { slot: s.id, open: !s.open },
                'Availability updated.',
              )
            }
          />
        </article>
      ))}
      {!slots.length && <p>No unused future slots.</p>}
    </>
  );
}
function Doctors({ mutate, data }) {
  return (
    <>
      <article>
        <h3>Add doctor account</h3>
        <Form
          button="Create doctor"
          action={(d) => mutate('doctors', d, 'Doctor account created.')}
        >
          <div className="fields">
            <Input label="Doctor name" name="name" />
            <Input label="Specialty" name="specialty" />
            <Input label="Email" name="email" type="email" />
            <Input
              label="Initial password (10+ characters)"
              name="password"
              type="password"
              minLength="10"
            />
            <Input
              label="Consultation fee (₹)"
              name="fee"
              type="number"
              min="0"
              max="100000"
            />
          </div>
        </Form>
      </article>
      <h3 className="sectionTitle">Doctor directory</h3>
      {data.doctors.map((d) => (
        <article className="row" key={d.id}>
          <strong>{d.name}</strong>
          <span>
            {d.specialty} · {money(d.fee)}
          </span>
        </article>
      ))}
    </>
  );
}
async function upload(file) {
  if (!file.size || file.size > 2 * 1024 * 1024)
    throw Error('Select a PDF under 2 MB.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(Error('Could not read this file.'));
    reader.readAsDataURL(file);
  });
}
function Visit({ v, role, mutate, print }) {
  const ids = { slot: v.slot, visit: v.id };
  const act = (route, d = {}, msg = 'Visit updated.') =>
    mutate(route, { ...ids, ...d }, msg);
  return (
    <article>
      <div className="row">
        <div>
          <p className="eyebrow">{time(v.when)}</p>
          <h3>{role === 'patient' ? v.doctorName : v.patientName}</h3>
          <p>
            {role === 'patient' ? 'Consultation' : v.doctorName} ·{' '}
            {money(v.fee)}
          </p>
        </div>
        <span className={'tag ' + v.status}>{v.status}</span>
      </div>
      {v.status === 'Booked' && (
        <div className="actions">
          <Action
            label="Cancel appointment"
            run={() => {
              if (window.confirm('Cancel this appointment?'))
                return act('cancel');
            }}
          />
        </div>
      )}
      {role === 'doctor' && v.status === 'Booked' && (
        <details>
          <summary>Finish visit and issue prescription</summary>
          <Form
            button="Complete visit"
            action={(d) =>
              act('complete', d, 'Visit completed and invoice generated.')
            }
          >
            <label>
              Visit notes
              <textarea required name="notes" maxLength="3000" />
            </label>
            <label>
              Prescription or follow-up instructions
              <textarea required name="prescription" maxLength="3000" />
            </label>
          </Form>
        </details>
      )}
      {v.notes && (
        <section className="record">
          <h4>Visit notes</h4>
          <p>{v.notes}</p>
          <h4>Digital prescription</h4>
          <p>{v.prescription}</p>
        </section>
      )}
      {role !== 'admin' && v.status !== 'Cancelled' && (
        <details>
          <summary>Medical reports ({v.reports.length})</summary>
          {v.reports.map((r) => (
            <Action
              key={r.id}
              label={'Download ' + r.name}
              run={async () => {
                const blob = await api(
                  'download',
                  { ...ids, report: r.id },
                  true,
                );
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = r.name;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 60000);
              }}
            />
          ))}
          {role === 'patient' && (
            <Form
              button="Upload PDF"
              action={async (d) =>
                act(
                  'reports',
                  { name: d.file.name, content: await upload(d.file) },
                  'Report uploaded.',
                )
              }
            >
              <Input
                type="file"
                name="file"
                label="Fictional report PDF (up to 2 MB)"
                accept="application/pdf"
              />
            </Form>
          )}
        </details>
      )}
      {v.invoice && (
        <div className="actions">
          <span className="tag">{v.invoice.paid ? 'Paid' : 'Payment due'}</span>
          <button className="secondary" onClick={() => print(v)}>
            View invoice
          </button>
          {role === 'admin' && !v.invoice.paid && (
            <Action label="Mark as paid" run={() => act('paid')} />
          )}
        </div>
      )}
      {v.feedback && (
        <p>
          ★ {v.feedback.rating}/5 · {v.feedback.comment}
        </p>
      )}
      {role === 'patient' && v.status === 'Completed' && (
        <details>
          <summary>
            {v.feedback ? 'Update feedback' : 'Rate this visit'}
          </summary>
          <Form
            button="Save feedback"
            action={(d) => act('feedback', d, 'Feedback saved.')}
          >
            <label>
              Rating
              <select name="rating" defaultValue={v.feedback?.rating || 5}>
                {[5, 4, 3, 2, 1].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <Input
              label="Comment"
              name="comment"
              maxLength="600"
              defaultValue={v.feedback?.comment}
            />
          </Form>
        </details>
      )}
    </article>
  );
}
function Invoice({ v, close }) {
  return (
    <main className="invoice">
      <Brand />
      <h1>Consultation invoice</h1>
      <p className="invoice-total">{money(v.fee)}</p>
      <dl>
        {Object.entries({
          'Invoice number': v.invoice.number,
          Issued: time(v.invoice.date),
          Patient: v.patientName,
          Doctor: v.doctorName,
          Appointment: time(v.when),
          'Consultation fee': money(v.fee),
          'Payment status': v.invoice.paid ? 'Paid' : 'Due',
        }).map(([k, val]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>
      <div className="actions no-print">
        <button onClick={() => window.print()}>Print / Save PDF</button>
        <button className="secondary" onClick={close}>
          Back to workspace
        </button>
      </div>
    </main>
  );
}
function Overview({ data, now, open }) {
  const { visits, user } = data;
  const booked = visits.filter((v) => v.status === 'Booked'),
    done = visits.filter((v) => v.invoice);
  const upcoming = booked.filter((v) => Date.parse(v.when) >= now);
  const reminders = upcoming.filter(
    (v) => Date.parse(v.when) - now <= 86400000,
  );
  const stats = [
    ['Booked visits', booked.length],
    ['Completed visits', done.length],
    user.role === 'admin'
      ? [
          'Collected fees',
          money(
            done.filter((v) => v.invoice.paid).reduce((n, v) => n + v.fee, 0),
          ),
        ]
      : ['Upcoming in 24h', reminders.length],
  ];
  return (
    <>
      <div className="stats">
        {stats.map(([k, n]) => (
          <article key={k}>
            <p>{k}</p>
            <strong>{n}</strong>
          </article>
        ))}
      </div>
      <article>
        <p className="eyebrow">Next 24 hours</p>
        <h3>Appointment reminders</h3>
        {reminders.length ? (
          reminders.map((v) => (
            <div className="row item" key={v.id}>
              <span>
                {v.patientName} · {v.doctorName}
              </span>
              <b>{time(v.when)}</b>
            </div>
          ))
        ) : (
          <p>You have no upcoming visits in the next 24 hours.</p>
        )}
      </article>
      {user.role === 'admin' && (
        <article>
          <h3>Hospital analytics</h3>
          <div className="tablewrap">
            <table>
              <caption className="sr-only">
                Appointment counts and billing by doctor
              </caption>
              <thead>
                <tr>
                  {[
                    'Doctor',
                    'Booked',
                    'Completed',
                    'Cancelled',
                    'Billed',
                    'Outstanding',
                  ].map((x) => (
                    <th key={x} scope="col">
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.doctors.map((d) => {
                  const rows = visits.filter((v) => v.doctor === d.id),
                    bills = rows.filter((v) => v.invoice);
                  return (
                    <tr key={d.id}>
                      <th scope="row">{d.name}</th>
                      {['Booked', 'Completed', 'Cancelled'].map((status) => (
                        <td key={status}>
                          {rows.filter((v) => v.status === status).length}
                        </td>
                      ))}
                      <td>{money(bills.reduce((n, v) => n + v.fee, 0))}</td>
                      <td>
                        {money(
                          bills
                            .filter((v) => !v.invoice.paid)
                            .reduce((n, v) => n + v.fee, 0),
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      )}
      <button className="secondary" onClick={() => open('Appointments')}>
        View appointments →
      </button>
    </>
  );
}
function App() {
  const [signed, setSigned] = useState(
      !!sessionStorage.getItem('medicare-token'),
    ),
    [data, setData] = useState(null),
    [page, setPage] = useState('Overview'),
    [msg, setMsg] = useState(''),
    [invoice, setInvoice] = useState(null),
    [now, setNow] = useState(Date.now());
  useEffect(() => {
    const screen = signed
      ? invoice
        ? 'Consultation invoice'
        : page
      : 'Account access';
    document.title = screen + ' | MediCare';
  }, [signed, invoice, page]);
  function logout() {
    sessionStorage.removeItem('medicare-token');
    setSigned(false);
    setData(null);
    setInvoice(null);
    setPage('Overview');
    setMsg('');
  }
  async function reload() {
    try {
      setData(await api('workspace'));
      setNow(Date.now());
    } catch (e) {
      if (e.status === 401) {
        logout();
        return;
      }
      throw e;
    }
  }
  useEffect(() => {
    if (!signed) return;
    const refresh = () => reload().catch((e) => setMsg(e.message));
    refresh();
    const i = setInterval(refresh, 60000);
    return () => clearInterval(i);
  }, [signed]);
  async function mutate(route, body, message) {
    await api(route, body);
    await reload();
    setMsg(message);
  }
  if (!signed) return <Auth onLogin={() => setSigned(true)} />;
  if (!data)
    return (
      <main className="invoice">
        <Brand />
        <p>{msg || 'Opening workspace…'}</p>
        <Action label="Retry" run={reload} />
        <button onClick={logout}>Sign out</button>
      </main>
    );
  if (invoice) return <Invoice v={invoice} close={() => setInvoice(null)} />;
  const role = data.user.role;
  const extra = {
    patient: 'Find a doctor',
    doctor: 'Availability',
    admin: 'Doctor accounts',
  }[role];
  const pages = [
    'Overview',
    extra,
    'Appointments',
    'Reports',
    'Tools',
    ...(role === 'admin' ? [] : ['Medical history']),
  ];
  const rows =
    page === 'Medical history'
      ? data.visits.filter((v) => v.status === 'Completed').reverse()
      : data.visits;
  function open(p) {
    setPage(p);
    setMsg('');
  }
  return (
    <div className="layout">
      <a className="skip-link" href="#workspace-content">
        Skip to workspace content
      </a>
      <aside>
        <Brand />
        <p className="eyebrow navlabel">Workspace</p>
        <nav>
          {pages.map((p) => (
            <button
              aria-current={page === p ? 'page' : undefined}
              key={p}
              onClick={() => open(p)}
            >
              {p}
            </button>
          ))}
        </nav>
        <button className="signout" onClick={logout}>
          Sign out
        </button>
      </aside>
      <main id="workspace-content" tabIndex={-1} className="workspace">
        <header>
          <span className="eyebrow">{role} portal</span>
          <span>{data.user.name}</span>
        </header>
        <div className="heading">
          <h1>{page}</h1>
          <button
            className="secondary"
            onClick={() =>
              reload()
                .then(() => setMsg('Workspace refreshed.'))
                .catch((e) => setMsg(e.message))
            }
          >
            Refresh
          </button>
        </div>
        {msg && (
          <p className="notice" role="status">
            {msg}
          </p>
        )}
        {page === 'Tools' ? (
          <Tools data={data} now={now} reload={reload} />
        ) : page === 'Reports' ? (
          <Reports data={data} now={now} />
        ) : page === 'Overview' ? (
          <Overview data={data} now={now} open={open} />
        ) : page === 'Find a doctor' ? (
          <Directory data={data} mutate={mutate} />
        ) : page === 'Availability' ? (
          <Availability data={data} mutate={mutate} />
        ) : page === 'Doctor accounts' ? (
          <Doctors data={data} mutate={mutate} />
        ) : rows.length ? (
          rows.map((v) => (
            <Visit
              key={v.id}
              v={v}
              role={role}
              mutate={mutate}
              print={setInvoice}
            />
          ))
        ) : (
          <article>
            <h3>
              {page === 'Medical history'
                ? 'No completed visits yet'
                : 'No appointments yet'}
            </h3>
            <p>
              {role === 'patient'
                ? 'Choose a doctor and book an available time to get started.'
                : 'New bookings will appear here.'}
            </p>
          </article>
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App />);
