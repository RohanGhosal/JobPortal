import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import axios from 'axios';
import App from './App';
import { API } from './components/api';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn(), isCancel: jest.fn(() => false) }));
const job = {postId:1,postProfile:'Java Developer',postDesc:'Build REST APIs',reqExperience:2,postTechStack:['Java','Spring Boot']};
const frontend = {postId:2,postProfile:'Frontend Developer',postDesc:'Build React apps',reqExperience:1,postTechStack:['React']};

beforeEach(() => {
  jest.clearAllMocks();
  window.history.replaceState({}, '', '/');
  axios.get.mockImplementation(url=>Promise.resolve({data:url.endsWith('/jobPost/1')?job:[job,frontend]}));
  axios.post.mockResolvedValue({data:job});
  axios.put.mockResolvedValue({data:job});
  axios.delete.mockResolvedValue({data:'deleted'});
});

test('loads actual job cards and filters without case sensitivity', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', {name:'Java Developer'})).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox',{name:'Search jobs'}), {target:{value:'java'}});
  expect(screen.queryByRole('heading',{name:'Frontend Developer'})).not.toBeInTheDocument();
});

test('publishes a new job using the existing POST route', async () => {
  window.history.replaceState({}, '', '/create');
  render(<App />);
  await screen.findByDisplayValue('3');
  fireEvent.change(screen.getByLabelText(/job title/i), {target:{value:'Backend Developer'}});
  fireEvent.change(screen.getByLabelText(/job description/i), {target:{value:'Build services'}});
  fireEvent.click(screen.getByRole('button',{name:'+ Java'}));
  fireEvent.click(screen.getByRole('button',{name:/publish job/i}));
  await waitFor(()=>expect(axios.post).toHaveBeenCalledWith(API+'/jobPost',expect.objectContaining({postId:3,postProfile:'Backend Developer',postTechStack:['Java']})));
  expect(await screen.findByRole('heading',{name:'Java Developer'})).toBeInTheDocument();
});

test('loads and saves an edit using the existing PUT route', async () => {
  window.history.replaceState({}, '', '/edit/1');
  render(<App />);
  const title=await screen.findByDisplayValue('Java Developer');
  fireEvent.change(title,{target:{value:'Senior Java Developer'}});
  fireEvent.click(screen.getByRole('button',{name:/save changes/i}));
  await waitFor(()=>expect(axios.put).toHaveBeenCalledWith(API+'/jobPost',expect.objectContaining({postId:1,postProfile:'Senior Java Developer'})));
});

test('asks before deleting, and uses the existing DELETE route', async () => {
  render(<App />);
  await screen.findByRole('heading',{name:'Java Developer'});
  fireEvent.click(screen.getByRole('button',{name:'Delete Java Developer'}));
  let dialog=screen.getByRole('dialog');
  expect(axios.delete).not.toHaveBeenCalled();
  fireEvent.click(within(dialog).getByRole('button',{name:'Cancel'}));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Delete Java Developer'}));
  dialog=screen.getByRole('dialog');
  fireEvent.click(within(dialog).getByRole('button',{name:'Delete job'}));
  await waitFor(()=>expect(axios.delete).toHaveBeenCalledWith(API+'/jobPost/1'));
});
