import { createCanvas, defineWorkflow, joinSession } from '@microsoft/copilot-sdk/extension';
import { load, readMonth, save, workflowName } from './records.mjs';
import { openDashboard, closeDashboard } from './server.mjs';

const phases = ['Read the two team notes', 'Choose a team to follow up with', 'Write the manager update'];
const workflow = defineWorkflow({
  meta: {
    name: workflowName,
    description: 'Read the Travel and Training notes in parallel, pause for a team choice in the Monthly spending dashboard, then write the manager update.',
    phases: phases.map(title => ({title})),
    limits: {maxTotalSubagents: 2, maxConcurrentSubagents: 2},
  },
  agents: {
    reader: {name: 'team-note-reader', infer: false, tools: [], prompt: 'Summarise only the supplied figures and team note. Write in plain English.'},
  },
  async run(ctx) {
    ctx.phase(phases[0]);
    const month = await ctx.step('month', async () => {
      const data = await readMonth();
      await save(ctx.runId, 'month', data);
      return data;
    });
    const findings = await ctx.parallel(month.teams.map((team, index) => async () => {
      const prompt = [
        'Which excerpt actually names the reason spending changed? Select the whole excerpt.',
        'An amount, a statement that spending changed, or a promise to investigate does not explain why. In that case return null.',
        team.name + ' team note: ' + team.excerpts.join(' '),
      ].join('\n');
      const answer = await ctx.agent(prompt, {
        agent: ctx.agents.reader, label: team.name,
        schema: {type: 'object', required: ['cause'], properties: {
          cause: {type: ['string', 'null'], enum: [...team.excerpts, null]},
        }},
      });
      if (!answer || !Object.hasOwn(answer, 'cause')) throw new Error(team.name + ' returned no finding.');
      if (answer.cause !== null && !team.excerpts.includes(answer.cause)) {
        throw new Error(team.name + ' could not support its finding with words from the note.');
      }
      const figure = team.name + ' spent ' + team.amount + ' ' + team.direction;
      const finding = answer.cause ? figure + ' because of ' + answer.cause.toLowerCase().replace(/[.!?]$/, '') + '.' : figure + ' and has yet to give a reason.';
      await ctx.step('finding-' + index, async () => {
        await save(ctx.runId, 'finding-' + index, finding);
        return finding;
      });
      return finding;
    }));
    if (findings.some(finding => !finding)) throw new Error('A team reader did not finish. Start a new run from the dashboard.');
    ctx.phase(phases[1]);
    ctx.log('Read both findings in the Monthly spending dashboard. Choose a team and click Resume there.');
    let team;
    for (let i = 1; !team; i++) {
      await ctx.pause('choose-team-' + i);
      const choice = await ctx.step('choice-' + i, () => load(ctx.runId, 'choice'));
      team = month.teams.find(entry => entry.name === choice)?.name;
      if (!team) ctx.log('Choose a team in the dashboard, then click Resume there.');
    }
    ctx.phase(phases[2]);
    const update = [...findings, 'Follow up with the ' + team.toLowerCase() + ' team about the reason.'].join(' ');
    const report = {month: month.month, runId: ctx.runId, findings, followUp: team, update};
    await save(ctx.runId, 'report', report);
    ctx.log(update);
    return report;
  },
});

const canvas = createCanvas({
  id: 'monthly-spending',
  displayName: 'Monthly spending',
  description: 'Open the monthly spending dashboard to run the update, read both team notes and choose the follow-up.',
  open: ctx => openDashboard(ctx.instanceId, session.workflow),
  onClose: ctx => closeDashboard(ctx.instanceId),
});
const session = await joinSession({canvases: [canvas], workflows: [workflow]});
