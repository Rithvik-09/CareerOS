export function Card({ title, description, action, className = '', children }) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || description || action) && (
        <header className="card-header">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {description && <p className="card-description">{description}</p>}
          </div>
          {action && <div>{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
