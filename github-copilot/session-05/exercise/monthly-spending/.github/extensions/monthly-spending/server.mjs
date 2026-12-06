import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { load, readMonth, save, workflowName } from './records.mjs';

const dashboards = new Map();
const assets = new Map([['', ['index.html', 'text/html']], ['dashboard.css', ['dashboard.css', 'text/css']], ['dashboard.js', ['dashboard.js', 'text/javascript']]]);
let changing = false;

async function currentRun(api) {
  const runs = await api.listRuns();
  return runs.filter(run => run.workflowName === workflowName).sort((a, b) => b.createdAt - a.createdAt)[0];
}

async function snapshot(api) {
  const run = await currentRun(api);
  const month = (run && await load(run.runId, 'month')) || await readMonth();
  const teams = await Promise.all(month.teams.map(async (team, i) => ({
    name: team.name, amount: team.amount, direction: team.direction, note: team.excerpts.join(' '),
    finding: run ? await load(run.runId, 'finding-' + i) : null,
  })));
  const report = run?.status === 'completed' ? await load(run.runId, 'report') : null;
  return {month: month.month, teams, status: run?.status ?? 'idle', runId: run?.runId ?? null,
    choice: run ? await load(run.runId, 'choice') : null, report, error: run?.error || run?.failure?.message || run?.reason};
}

function conflict(message) {
  return Object.assign(new Error(message), {status: 409});
}

async function change(api, action, input) {
  if (changing) throw conflict('The previous click is still being processed.');
  changing = true;
  try {
    const run = await currentRun(api);
    if ((run?.runId ?? null) !== input.runId) throw conflict('The run changed. Check the dashboard and try again.');
    if (action === 'start') {
      if (run && !['completed', 'error', 'cancelled', 'halted'].includes(run.status)) throw conflict('This run is already open.');
      await api.start(workflowName, {notifyOnComplete: false});
    } else {
      if (run?.status !== 'paused') throw conflict('Wait until the workflow pauses.');
      const month = await load(run.runId, 'month');
      if (!month?.teams.some(team => team.name === input.team)) throw conflict('Choose a team first.');
      await save(run.runId, 'choice', input.team);
      await api.resume(run.runId, {notifyOnComplete: false});
    }
    return await snapshot(api);
  } finally {
    changing = false;
  }
}

export async function openDashboard(id, api) {
  if (dashboards.has(id)) return dashboards.get(id).view;
  const prefix = '/' + randomUUID() + '/';
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const send = (status, value) => {
      res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
      res.end(JSON.stringify(value));
    };
    try {
      if (req.headers.host !== server.address().address + ':' + server.address().port || !req.url.startsWith(prefix)) return send(404, {});
      const route = req.url.slice(prefix.length);
      if (req.method === 'GET' && assets.has(route)) {
        const [name, mime] = assets.get(route);
        const body = await readFile(new URL(name, import.meta.url));
        res.writeHead(200, {'Content-Type': mime + '; charset=utf-8'});
        return res.end(body);
      }
      if (req.method === 'GET' && route === 'state') return send(200, await snapshot(api));
      if (req.method !== 'POST' || !['start', 'resume'].includes(route)) return send(404, {});
      if (req.headers['content-type'] !== 'application/json') return send(415, {error: 'Expected a dashboard request.'});
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1024) return send(413, {});
      }
      return send(200, await change(api, route, JSON.parse(body)));
    } catch (error) {
      send(error.status ?? 500, {error: error.message});
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const view = {title: 'Monthly spending', url: 'http://127.0.0.1:' + server.address().port + prefix};
  dashboards.set(id, {server, view});
  return view;
}

export function closeDashboard(id) {
  dashboards.get(id)?.server.close();
  dashboards.delete(id);
}
