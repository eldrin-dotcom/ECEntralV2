import React from 'react';

export const Hero: React.FC = () => {
  return (
    <section className="hero-section" aria-label="Welcome Engineers">
      <h1 className="hero-title">
        <span className="title-welcome">WELCOME</span>
        <span className="title-engineers">ENGINEERS</span>
      </h1>
      <p className="hero-subtitle">
        ONE ORGANIZATION. ONE PROFESSION. ONE FAMILY
      </p>
    </section>
  );
};
