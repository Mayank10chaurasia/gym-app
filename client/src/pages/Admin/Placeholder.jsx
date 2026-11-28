import React from 'react';

export default function Placeholder({ title }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-heading text-primaryText">{title}</h1>
      <p className="mt-4 text-secondaryText">Under construction.</p>
    </div>
  );
}
