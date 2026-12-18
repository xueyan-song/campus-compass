import { Link } from 'react-router-dom';
import { FEEDBACK_EMAIL, FEEDBACK_FORM_URL } from '../config';

export function Feedback() {
  return (
    <section className="narrow">
      <h1>Help us improve</h1>
      <p className="lead">This is an early pilot built by a student. Your feedback decides what we build next.</p>
      <h2>The quickest way</h2>
      <p>
        On any resource page, answer <em>"Did you know about this before?"</em> and <em>"Is it useful?"</em>. Those two taps tell us which
        resources actually help.
      </p>
      <h2>Tell us more</h2>
      {FEEDBACK_FORM_URL ? (
        <p>
          <a className="btn btn-primary" href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer">
            Open the feedback form
          </a>
        </p>
      ) : FEEDBACK_EMAIL ? (
        <p>
          Email <a href={`mailto:${FEEDBACK_EMAIL}`}>{FEEDBACK_EMAIL}</a>.
        </p>
      ) : (
        <p className="muted">The feedback form is coming soon.</p>
      )}
      <p>Useful things to tell us: a resource you wish you had known earlier, something that looks wrong, or what was confusing.</p>
      <p className="banner">Please don't include personal information such as your UIN, grades, visa status or health details.</p>
      <p>
        <Link to="/privacy">How we handle data</Link>
      </p>
    </section>
  );
}
