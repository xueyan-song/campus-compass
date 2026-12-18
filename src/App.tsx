import { HashRouter, Route, Routes, Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Start } from './pages/Start';
import { Dashboard } from './pages/Dashboard';
import { Explore } from './pages/Explore';
import { ResourceDetail } from './pages/ResourceDetail';
import { Plan } from './pages/Plan';
import { Feedback } from './pages/Feedback';
import { Privacy } from './pages/Privacy';
import { Settings } from './pages/Settings';

// HashRouter keeps links working on static hosting such as GitHub Pages.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/start" element={<Start />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/resource/:id" element={<ResourceDetail />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<section className="narrow"><h1>Page not found</h1><Link to="/">Go home</Link></section>} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
