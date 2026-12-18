import { Link } from 'react-router-dom';
import { RESOURCES } from '../data';

export function Home() {
  return (
    <section className="hero">
      <p className="eyebrow">Independent student guide · UIUC pilot</p>
      <h1>Find opportunities before you miss them.</h1>
      <p className="lead">
        Discover campus resources that fit your major, goals and timing — with the official link, what to check, and the next step for each.
      </p>
      <div className="row">
        <Link to="/start" className="btn btn-primary btn-lg">
          Get my guide
        </Link>
        <Link to="/explore" className="btn btn-ghost btn-lg">
          Browse resources
        </Link>
      </div>
      <ul className="trust">
        <li>No university login required</li>
        <li>Free to try · takes about a minute</li>
        <li>{RESOURCES.length} resources, each linked to an official source</li>
      </ul>
      <div className="callout">
        <h2>Why this exists</h2>
        <p>
          Many students only hear about useful options — like self-paced math courses, research programs or free tutoring — when it's
          already too late to use them. This guide puts the right ones in front of you early, so you can check them with your advisor and
          act in time.
        </p>
      </div>
      <p className="muted small">Not affiliated with the University of Illinois. This guide doesn't replace your advisor or official offices.</p>
    </section>
  );
}
