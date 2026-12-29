import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AddRounded from '@mui/icons-material/AddRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import TimelineRounded from '@mui/icons-material/TimelineRounded';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import GridViewRounded from '@mui/icons-material/GridViewRounded';
import ViewListRounded from '@mui/icons-material/ViewListRounded';
import CodeRounded from '@mui/icons-material/CodeRounded';
import { API } from './api';

export default function AllPosts() {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('latest');
  const [layout, setLayout] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [pending, setPending] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    axios.get(API + '/jobPosts', { signal: controller.signal })
      .then(({ data }) => setJobs(Array.isArray(data) ? data : []))
      .catch(e => { if (!axios.isCancel(e)) setError('Unable to load jobs. Make sure your Spring Boot server is running on port 8080.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    const keyword = query.trim();
    setMatches(null);
    setSearching(false);
    if (!keyword) return;
    const controller = new AbortController();
    setSearching(true);
    const timer = setTimeout(() => {
      axios.get(API + '/jobPosts/keyword/' + encodeURIComponent(keyword), { signal: controller.signal })
        .then(({ data }) => setMatches(Array.isArray(data) ? data : []))
        .catch(e => { if (!axios.isCancel(e)) setMatches(null); })
        .finally(() => { if (!controller.signal.aborted) setSearching(false); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, refresh]);

  const skills = useMemo(() => new Set(jobs.flatMap(job => job.postTechStack || []).map(s => s.toLowerCase())).size, [jobs]);
  const average = jobs.length ? (jobs.reduce((sum, job) => sum + (Number(job.reqExperience) || 0), 0) / jobs.length).toFixed(1) : '0';
  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const found = jobs.filter(job => !keyword || [job.postProfile, job.postDesc, ...(job.postTechStack || [])]
      .some(value => String(value || '').toLowerCase().includes(keyword)));
    const map = new Map(found.map(job => [job.postId, job]));
    if (keyword && matches) matches.forEach(job => map.set(job.postId, job));
    return [...map.values()].sort((a,b) => sort === 'name' ? (a.postProfile || '').localeCompare(b.postProfile || '') :
      sort === 'experience' ? a.reqExperience - b.reqExperience : b.postId - a.postId);
  }, [jobs, query, matches, sort]);

  const removeJob = async () => {
    if (!pending) return;
    setDeleting(true);
    try {
      await axios.delete(API + '/jobPost/' + pending.postId);
      setJobs(previous => previous.filter(job => job.postId !== pending.postId));
      setMatches(previous => previous && previous.filter(job => job.postId !== pending.postId));
      setNotice('Job removed successfully.');
      setPending(null);
      setRefresh(n => n + 1);
    } catch {
      setNotice('Unable to delete this job. Please try again.');
    } finally { setDeleting(false); }
  };

  return (
    <div className="page enter">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>All jobs</strong></div><span className={'status-pill ' + (error ? 'offline' : '')}><span className="status-dot" />{loading ? 'Connecting' : error ? 'API unavailable' : 'API connected'}</span></header>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="hero-dot" /> RECRUITMENT WORKSPACE</div><h1>Find the right<br className="hero-break" /> talent.</h1><p>Manage job openings, search required skills, and keep your hiring pipeline organized in one place.</p><Link className="btn hero-btn" to="/create"><AddRounded /> Create a job <ArrowOutwardRounded className="small-icon" /></Link></div>
        <div className="hero-visual" aria-hidden="true"><div className="orb orb-one" /><div className="orb orb-two" /><div className="visual-card visual-back"><span /><span /><span /></div><div className="visual-card visual-front"><span className="visual-icon"><WorkOutlineRounded /></span><div><strong>Job listings</strong><small>Manage your opportunities</small></div><span className="visual-check">✓</span></div><div className="visual-tag"><CodeRounded /> Built for developers</div></div>
      </section>
      <section className="metrics" aria-label="Job statistics">
        {[[WorkOutlineRounded,'Total job posts',jobs.length,'blue'],[LayersOutlined,'Unique skills',skills,'green'],[TimelineRounded,'Avg. experience',average + ' yrs','violet']].map(([Icon,label,value,tone]) => (
          <article className="metric" key={label}><span className={'metric-icon ' + tone}><Icon /></span><div><p>{label}</p><strong>{loading ? '—' : value}</strong></div><span className="metric-caption">From live jobs</span></article>
        ))}
      </section>
      <section className="listing" aria-label="Job listings">
        <div className="section-title"><div><span className="eyebrow dark">JOB MANAGEMENT</span><h2>Explore job posts <span className="count-badge">{filtered.length}</span></h2><p>Search, review and manage every opening.</p></div><button className="btn btn-outline" onClick={() => setRefresh(n => n + 1)} disabled={loading}><RefreshRounded /> Refresh</button></div>
        <div className="toolbar">
          <label className="search-box"><SearchRounded /><input aria-label="Search jobs" placeholder="Search roles, descriptions or skills..." value={query} onChange={e=>setQuery(e.target.value)} />{query && <button type="button" className="icon-button clear" aria-label="Clear search" onClick={()=>setQuery('')}><CloseRounded /></button>}</label>
          <select className="select" aria-label="Sort jobs" value={sort} onChange={e=>setSort(e.target.value)}><option value="latest">Newest ID first</option><option value="name">Title A–Z</option><option value="experience">Experience: low to high</option></select>
          <div className="view-switch" aria-label="View style"><button type="button" aria-label="Grid view" aria-pressed={layout==='grid'} className={layout==='grid'?'selected':''} onClick={()=>setLayout('grid')}><GridViewRounded /></button><button type="button" aria-label="List view" aria-pressed={layout==='list'} className={layout==='list'?'selected':''} onClick={()=>setLayout('list')}><ViewListRounded /></button></div>
        </div>
        {notice && <div className="notice" role="status">{notice}<button className="icon-button" onClick={()=>setNotice('')} aria-label="Dismiss notification"><CloseRounded /></button></div>}
        {error && <div className="error-panel" role="alert">{error}<button className="btn btn-outline" onClick={()=>setRefresh(n=>n+1)}>Retry</button></div>}
        {loading ? <div className="job-grid">{[0,1,2].map(i=><div key={i} className="skeleton" />)}</div> : !filtered.length && !error ? <div className="empty-state"><span className="empty-icon"><SearchRounded /></span><h3>{query ? 'No matching jobs' : 'No jobs yet'}</h3><p>{query ? 'Try a different title or skill.' : 'Create your first opening to get started.'}</p>{query ? <button className="btn btn-primary" onClick={()=>setQuery('')}>Clear search</button> : <Link className="btn btn-primary" to="/create">Create a job</Link>}</div> : <><div className="result-line" aria-live="polite">{searching ? 'Searching...' : filtered.length + (filtered.length===1 ? ' job' : ' jobs') + (query ? ' matching your search' : ' available')} </div><div className={'job-grid '+(layout==='list'?'list-layout':'')}>{filtered.map((job,index)=><article className="job-card" key={job.postId} style={{animationDelay: Math.min(index,8)*45+'ms'}}>
          <div className="card-top"><span className={'job-icon tone-'+(job.postId%4)}><WorkOutlineRounded /></span><span className="job-id">ID #{job.postId}</span></div>
          <h3>{job.postProfile || 'Untitled role'}</h3><span className="experience"><TimelineRounded /> {job.reqExperience} {Number(job.reqExperience)===1?'year':'years'} experience</span>
          <p className="description">{job.postDesc || 'No description provided.'}</p>
          <div className="tags" aria-label="Required skills">{(job.postTechStack || []).map((skill,i)=><span className="tag" key={skill+i}>{skill}</span>)}</div>
          <div className="card-footer"><Link className="card-edit" to={'/edit/'+job.postId}><EditOutlined /> Edit job</Link><button type="button" className="icon-button delete" aria-label={'Delete '+job.postProfile} onClick={()=>setPending(job)}><DeleteOutlineRounded /></button></div>
        </article>)}</div></>}
      </section>
      <footer className="page-footer"><span>JobPortal <span className="footer-dot">•</span> Full-stack learning project</span><a href="https://rohan-portfolio-ruddy.vercel.app/" target="_blank" rel="noreferrer">Built by Rohan Ghosal <ArrowOutwardRounded /></a></footer>
      {pending && <div className="modal-backdrop" onClick={()=>!deleting&&setPending(null)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="delete-title" onClick={e=>e.stopPropagation()}><span className="delete-mark"><DeleteOutlineRounded /></span><h2 id="delete-title">Delete this job?</h2><p><strong>{pending.postProfile}</strong> will be permanently removed from the database.</p><div className="modal-actions"><button className="btn btn-outline" disabled={deleting} onClick={()=>setPending(null)}>Cancel</button><button className="btn btn-danger" disabled={deleting} onClick={removeJob}>{deleting?'Deleting...':'Delete job'}</button></div></section></div>}
    </div>
  );
}
