async function csrfToken() {
  const res = await fetch('/api/csrf', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('We could not reach the server. Check your connection or call us.');
  return (await res.json()).token;
}

async function post(path, body) {
  const headers = { Accept: 'application/json', 'X-CSRF-TOKEN': await csrfToken() };
  const isForm = body instanceof FormData;
  if (!isForm) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, { method: 'POST', credentials: 'same-origin', headers, body: isForm ? body : JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) throw new Error('Too many attempts. Wait a minute and try again.');
  if (!res.ok) throw new Error(data.message || data.error || 'Your request was not saved. Please try again.');
  return data;
}

export const submitEnquiry = (data) => post('/api/enquiries', data);
export const submitApplication = (form) => post('/api/career/applications', form);
