import { GOATCOUNTER_CODE, FEEDBACK_FORM_URL } from '../config';

export function Privacy() {
  return (
    <section className="narrow prose">
      <h1>Privacy</h1>
      <p className="lead">Short version: no account, no tracking cookies, and your profile never leaves your device.</p>
      <h2>What stays on your device</h2>
      <p>
        Your year, major, goals, saved items and votes are stored in your browser's local storage. We can't see them. You can delete them
        anytime in <a href="#/settings">Settings</a>.
      </p>
      <h2>What we count</h2>
      {GOATCOUNTER_CODE ? (
        <p>
          We use GoatCounter, a privacy-friendly analytics tool without cookies, to count anonymous events such as page views, which
          resources are opened or saved, and yes/no votes. These counts are not linked to you, and we never send your profile.
        </p>
      ) : (
        <p>Analytics are currently turned off.</p>
      )}
      <h2>Feedback you send</h2>
      <p>
        {FEEDBACK_FORM_URL
          ? 'Feedback forms are handled by Google Forms. Only what you type is collected. Please don’t include personal or sensitive information.'
          : 'If you contact us, only what you write is collected. Please don’t include personal or sensitive information.'}{' '}
        We plan to keep raw feedback for up to 90 days and keep only summary counts after that.
      </p>
      <h2>What we never collect</h2>
      <p>Your name, UIN or NetID, grades, transcripts, passport or visa documents, or your university login.</p>
      <h2>Not official</h2>
      <p>
        Campus Compass is an independent student project and is not affiliated with the University of Illinois. It doesn't give academic,
        financial, legal, immigration or medical advice. Always confirm with the official office.
      </p>
    </section>
  );
}
