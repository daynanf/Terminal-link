/**
 * TEMPORARY scaffold: marks a screen or component that a Sprint 1 task still has to build.
 * Not user-facing, so its text is not translated. Delete this file (and .placeholder in
 * global.css) when no component uses it any more.
 */
export function Placeholder({ name, task, owner, children }) {
  return (
    <section className="placeholder" data-task={task}>
      <strong>{name}</strong>: to be built in {task} ({owner})
      {children ? <div>{children}</div> : null}
    </section>
  );
}
