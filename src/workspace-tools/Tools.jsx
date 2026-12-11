import React, { useState } from 'react';

const entries = import.meta.glob('./pages/*.jsx', {
  eager: true,
  import: 'default',
});
const catalog = Object.values(entries).sort((a, b) =>
  a.title.localeCompare(b.title),
);

export default function Tools(props) {
  const [selected, setSelected] = useState('');
  const entries = catalog.filter((item) =>
    item.roles.includes(props.data.user.role),
  );
  const active = entries.find((item) => item.id === selected) || entries[0];
  if (!active) return <p>No tools are available for your role.</p>;
  const Screen = active.Screen;
  return (
    <section className="workspace-tools">
      <label>
        Workspace tool
        <select
          value={active.id}
          onChange={(event) => setSelected(event.target.value)}
        >
          {entries.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <article key={active.id}>
        <h2>{active.title}</h2>
        <Screen {...props} />
      </article>
    </section>
  );
}
