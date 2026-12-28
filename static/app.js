const editor=document.getElementById('editor'), fileList=document.getElementById('fileList');
let currentFile='sample_input.txt', dirty=false;
const statusEl=document.getElementById('status');
function status(s){statusEl.textContent=s}
function markDirty(){dirty=true;document.getElementById('saveState').textContent='Unsaved changes';}
function updateLines(){const n=editor.value.split('\n').length;document.getElementById('lineNumbers').textContent=Array.from({length:n},(_,i)=>i+1).join('\n')}
editor.addEventListener('input',()=>{markDirty();updateLines()});
editor.addEventListener('scroll',()=>{document.getElementById('lineNumbers').scrollTop=editor.scrollTop});
async function api(url,opts={}){const r=await fetch(url,{headers:{'Content-Type':'application/json'},...opts});const d=await r.json();if(!r.ok)throw new Error(d.error||'Request failed');return d}
async function refreshFiles(){try{const files=await api('/api/files');fileList.innerHTML='';files.forEach(f=>{const el=document.createElement('div');el.className='file-item'+(f.name===currentFile?' active':'');el.innerHTML='<span class="file-icon">▤</span>'+f.name;el.onclick=()=>openFile(f.name);fileList.appendChild(el)})}catch(e){status(e.message)}}
async function openFile(name){try{if(dirty&&!confirm('Discard unsaved changes?'))return;const d=await api('/api/file?name='+encodeURIComponent(name));currentFile=d.name;editor.value=d.content;dirty=false;document.getElementById('activeTab').textContent=currentFile;document.getElementById('saveState').textContent='Saved';updateLines();refreshFiles();status('Opened '+name)}catch(e){status(e.message)}}
async function saveFile(){try{await api('/api/file',{method:'POST',body:JSON.stringify({name:currentFile,content:editor.value})});dirty=false;document.getElementById('saveState').textContent='Saved';status('Saved '+currentFile);refreshFiles();return true}catch(e){status(e.message);return false}}
document.getElementById('saveBtn').onclick=saveFile;
document.getElementById('openBtn').onclick=async()=>{const name=prompt('Enter workspace filename to open (for example sample_input.txt):');if(name)openFile(name)};
document.getElementById('newBtn').onclick=()=>{if(dirty&&!confirm('Discard unsaved changes?'))return;const name=prompt('New source filename:','untitled.txt');if(!name)return;currentFile=name;editor.value='';dirty=true;document.getElementById('activeTab').textContent=name;document.getElementById('saveState').textContent='New file';updateLines();refreshFiles()};
document.getElementById('refreshBtn').onclick=refreshFiles;
document.querySelectorAll('.out-tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.out-tab').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');document.querySelectorAll('.pane').forEach(p=>p.classList.remove('visible'));document.getElementById(b.dataset.pane+'Pane').classList.add('visible')});

function compilerSummary(name, result) {
  const files = result.outputs || {};
  const base = name.replace(/\.[^.]+$/, '');
  const lines = [result.ok ? 'Compilation successful' : 'Compilation failed', 'Source: ' + name];
  const hex = files[base + '.hex'];
  if (hex) {
    const words = hex.trim().split(/\s+/);
    if (words.every(word => /^[\da-f]{8}$/i.test(word))) lines.push('Instructions: ' + words.length);
  }
  const diagnostics = (result.stdout || '').split(/\r?\n/)
    .filter(line => /\b(error[s]?|warning[s]?|cannot|failed|invalid|not executed|not compiled|not run)\b/i.test(line));
  if (result.stderr) diagnostics.push(result.stderr.trim());
  if (!result.ok && result.returncode) lines.push('Exit code: ' + result.returncode);
  if (diagnostics.length) lines.push('', ...diagnostics);
  if (Object.keys(files).length) lines.push('', 'Generated files', ...Object.keys(files).map(f => '  ✓ ' + f));
  if (!result.ok) {
    const missing = ['.s', '.lst', '.hex'].map(ext => base + ext).filter(f => !(f in files));
    if (missing.length) lines.push('', 'Missing output: ' + missing.join(', '));
    lines.push('See Raw Output for the compiler transcript.');
  }
  return lines.join('\n');
}

const compileBtn = document.getElementById('compileBtn');
const pane = key => document.getElementById(key + 'Pane');
compileBtn.onclick = async () => {
  const name = currentFile;
  compileBtn.disabled = true;
  document.querySelector('[data-pane="console"]').click();
  for (const key of ['raw', 'assembly', 'listing']) pane(key).textContent = '';
  const summary = pane('console');
  summary.textContent = 'Compiling ' + name + '…';
  summary.dataset.state = 'running';
  summary.scrollTop = 0;
  try {
    if (dirty && !await saveFile()) throw new Error('Save failed. ' + statusEl.textContent);
    status('Running Tarsier compiler…');
    const result = await api('/api/compile', {method:'POST', body:JSON.stringify({name})});
    const files = result.outputs || {};
    const base = name.replace(/\.[^.]+$/, '');
    pane('raw').textContent = [result.stdout, result.stderr && '[STDERR]\n' + result.stderr]
      .filter(Boolean).join('\n') || 'No compiler transcript available.';
    pane('assembly').textContent = files[base + '.s'] || 'No assembly generated.';
    pane('listing').textContent = [files[base + '.lst'], files[base + '.hex'] && '--- HEX ---\n' + files[base + '.hex']]
      .filter(Boolean).join('\n\n') || 'No listing or HEX generated.';
    summary.textContent = compilerSummary(name, result);
    summary.dataset.state = result.ok ? 'success' : 'failure';
    status(result.ok ? 'Compilation successful' : 'Compilation failed');
    refreshFiles();
  } catch (error) {
    summary.dataset.state = 'failure';
    summary.textContent = 'Compilation failed for ' + name + '\n' + error.message;
    status('Compilation failed');
  } finally {
    compileBtn.disabled = false;
  }
};
updateLines();refreshFiles();
