import { NavLink, Link } from 'react-router-dom';
import WorkOutline from '@mui/icons-material/WorkOutline';
import GridViewRounded from '@mui/icons-material/GridViewRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import CodeRounded from '@mui/icons-material/CodeRounded';

export default function Navbar() {
  return (
    <aside className="sidebar">
      <Link to="/" className="brand" aria-label="JobPortal home">
        <span className="brand-mark"><WorkOutline /></span>
        <span><strong>JobPortal</strong><small>Hiring workspace</small></span>
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        <span className="sidebar-label">WORKSPACE</span>
        <NavLink to="/" end><GridViewRounded /><span>All jobs</span></NavLink>
        <NavLink to="/create"><AddRounded /><span>Create job</span></NavLink>
        <span className="sidebar-label resources-label">RESOURCES</span>
        <a href="https://rohan-portfolio-ruddy.vercel.app/" target="_blank" rel="noreferrer"><CodeRounded /><span>Contact / Portfolio</span><ArrowOutwardRounded className="nav-external" /></a>
      </nav>
      <div className="sidebar-bottom">
        <div className="developer-card"><span className="avatar">RG</span><div><strong>Rohan Ghosal</strong><small>Java backend developer</small></div></div>
        <span className="sidebar-footnote">React & Spring Boot <span>•</span> PostgreSQL</span>
      </div>
    </aside>
  );
}
