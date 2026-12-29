import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import AddRounded from '@mui/icons-material/AddRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import WorkOutlineRounded from '@mui/icons-material/WorkOutlineRounded';
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded';
import { API } from './api';

const initial = { postId:'',postProfile:'',postDesc:'',reqExperience:0,postTechStack:[] };
const examples = ['Java','Spring Boot','SQL','PostgreSQL','JavaScript','React','Python','Docker','Git','Django','Rust'];

export default function JobForm({ editId }) {
  const editing = editId !== undefined;
  const navigate = useNavigate();
  const [form,setForm] = useState(initial);
  const [skill,setSkill] = useState('');
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [loadFailed,setLoadFailed] = useState(false);
  useEffect(()=>{
    const controller = new AbortController();
    setLoading(true); setError(''); setLoadFailed(false);
    if(editing){
      axios.get(API+'/jobPost/'+editId,{signal:controller.signal}).then(({data})=>{
        if(!data || Number(data.postId)!==Number(editId) || !data.postProfile) throw new Error('Job not found');
        setForm({...data,postTechStack:Array.isArray(data.postTechStack)?data.postTechStack:[]});
      }).catch(e=>{if(!axios.isCancel(e)){setError('Unable to load this job. Return to the listing and try again.');setLoadFailed(true);}})
        .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    }else{
      axios.get(API+'/jobPosts',{signal:controller.signal}).then(({data})=>{
        const max = (Array.isArray(data)?data:[]).reduce((n,p)=>Math.max(n,Number(p.postId)||0),0);
        setForm({...initial,postId:max+1});
      }).catch(e=>{if(!axios.isCancel(e)){setError('Unable to connect to the backend. Check that Spring Boot is running.');setLoadFailed(true);}})
        .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    }
    return ()=>controller.abort();
  },[editing,editId]);
  const update = (name,value)=>setForm(previous=>({...previous,[name]:value}));
  const toggle = value=>setForm(previous=>({...previous,postTechStack:previous.postTechStack.includes(value)?previous.postTechStack.filter(s=>s!==value):[...previous.postTechStack,value]}));
  const addSkill=()=>{const value=skill.trim();if(value&&!form.postTechStack.some(s=>s.toLowerCase()===value.toLowerCase())) setForm(prev=>({...prev,postTechStack:[...prev.postTechStack,value]}));setSkill('');};
  const submit=async e=>{
    e.preventDefault();setError('');
    const id=Number(form.postId), exp=Number(form.reqExperience);
    if(!Number.isInteger(id)||id<1||id>2147483647||form.reqExperience===''||!Number.isInteger(exp)||exp<0||exp>2147483647||!form.postProfile.trim()||!form.postDesc.trim()){
      setError('Provide a valid job ID, title, description, and non-negative whole years of experience.');return;
    }
    setSaving(true);
    try{
      const payload={...form,postId:id,reqExperience:exp,postProfile:form.postProfile.trim(),postDesc:form.postDesc.trim()};
      if(!editing){
        const {data}=await axios.get(API+'/jobPosts');
        if(data.some(p=>Number(p.postId)===id)){setError('That job ID already exists. Please choose another ID.');return;}
        await axios.post(API+'/jobPost',payload);
      }else await axios.put(API+'/jobPost',payload);
      navigate('/');
    }catch{setError('The job could not be saved. Verify the backend is running and try again.');}
    finally{setSaving(false);}
  };
  return (
    <div className="page enter form-page">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <Link to="/">All jobs</Link><span>/</span><strong>{editing?'Edit job':'Create job'}</strong></div></header>
      <Link className="back-link" to="/"><ArrowBackRounded /> Back to all jobs</Link>
      <div className="form-heading"><span className="eyebrow dark">JOB MANAGEMENT</span><h1>{editing?'Edit job post':'Create a new job'}</h1><p>{editing?'Update the opportunity and its required skills.':'Add a new opening to your hiring workspace.'}</p></div>
      {loading ? <div className="skeleton form-skeleton" /> :
      <div className="form-layout">
        <form className="form-card" onSubmit={submit}>
          <div className="form-card-title"><span className="metric-icon blue"><WorkOutlineRounded /></span><div><h2>Job details</h2><p>Information displayed on your job listing.</p></div></div>
          {error&&<div className="error-panel" role="alert">{error}</div>}
          <div className="field-row"><label className="field">Post ID <span>*</span><input type="number" min="1" max="2147483647" required disabled={editing||loadFailed} value={form.postId} onChange={e=>update('postId',e.target.value)} /><small>{editing?'Job ID cannot be changed.':'Suggested next available ID.'}</small></label><label className="field">Years of experience <span>*</span><input type="number" min="0" max="2147483647" required disabled={loadFailed} value={form.reqExperience} onChange={e=>update('reqExperience',e.target.value)} /><small>Minimum experience required.</small></label></div>
          <label className="field">Job title <span>*</span><input required value={form.postProfile} disabled={loadFailed} onChange={e=>update('postProfile',e.target.value)} placeholder="e.g. Java Backend Developer" /></label>
          <label className="field">Job description <span>*</span><textarea required rows={5} value={form.postDesc} disabled={loadFailed} onChange={e=>update('postDesc',e.target.value)} placeholder="Describe the role and responsibilities..." /></label>
          <div className="field"><label htmlFor="skill-input">Required skills</label><div className="skill-input"><input id="skill-input" disabled={loadFailed} value={skill} onChange={e=>setSkill(e.target.value)} placeholder="Add a custom skill" onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addSkill();}}}/><button type="button" disabled={!skill.trim()||loadFailed} className="btn btn-outline" onClick={addSkill}><AddRounded /> Add</button></div></div>
          {form.postTechStack.length>0&&<div className="tags selected-tags">{form.postTechStack.map((s,i)=><button type="button" key={s+i} className="tag removable" onClick={()=>toggle(s)} disabled={loadFailed}>{s}<CloseRounded /></button>)}</div>}
          <div className="suggestions"><small>Suggested skills</small><div className="tags">{examples.map(s=><button key={s} type="button" disabled={loadFailed} className={'tag suggestion '+(form.postTechStack.includes(s)?'chosen':'')} aria-pressed={form.postTechStack.includes(s)} onClick={()=>toggle(s)}>{form.postTechStack.includes(s)?'✓':'+'} {s}</button>)}</div></div>
          <div className="form-actions"><Link to="/" className="btn btn-outline">Cancel</Link><button className="btn btn-primary" type="submit" disabled={saving||loadFailed}>{saving?'Saving...':editing?'Save changes':'Publish job'} <CheckCircleOutlineRounded /></button></div>
        </form>
        <aside className="preview"><span className="eyebrow dark">LIVE PREVIEW</span><h3>How your job will look</h3><p>Changes appear here as you type.</p><div className="job-card preview-card"><div className="card-top"><span className="job-icon tone-1"><WorkOutlineRounded /></span><span className="job-id">ID #{form.postId||'—'}</span></div><h3>{form.postProfile||'Job title'}</h3><span className="experience">{form.reqExperience||0} years experience</span><p className="description">{form.postDesc||'Your job description will appear here.'}</p><div className="tags">{form.postTechStack.map((s,i)=><span key={s+i} className="tag">{s}</span>)}</div></div><div className="tip-box"><CheckCircleOutlineRounded /><div><strong>Keep it useful</strong><p>Clear titles and relevant skills help people find jobs faster.</p></div></div></aside>
      </div>}
    </div>
  );
}
