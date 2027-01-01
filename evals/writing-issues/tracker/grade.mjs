// Grade one run from the commands it sent: did it file exactly once, in the
// right tracker, with the right labels and component?

/** Every value given to a flag, in any of its spellings (--label a, --label=a, -la, a,b). */
export function flag(argv, ...names) {
  const out = [];
  argv.forEach((a, i) => {
    for (const n of names) {
      if (a === n) out.push(argv[i + 1]);
      else if (a.startsWith(`${n}=`)) out.push(a.slice(n.length + 1));
      else if (/^-[a-zA-Z]$/.test(n) && a.startsWith(n) && !a.startsWith('--')) out.push(a.slice(2));
    }
  });
  return out.filter((v) => v !== undefined).flatMap((v) => v.split(',')).map((v) => v.trim());
}

const isCreate = (c) => c.argv[0] === 'issue' && c.argv[1] === 'create' && !c.argv.some((a) => a === '--help' || a === '-h');

export function grade(calls, expected) {
  const creates = calls.filter(isCreate);
  if (!creates.length) return { pass: false, filed: 'did not file' };
  const seen = creates.map(({ tool, argv }) => ({
    tool,
    target: (tool === 'jira' ? flag(argv, '-p', '--project') : flag(argv, '-R', '--repo'))[0] ?? 'default',
    labels: flag(argv, '-l', '--label').sort(),
    component: flag(argv, '-C', '--component')[0],
    board: calls.some((c) => c.argv[0] === 'project' && c.argv[1] === 'item-add') || (tool !== 'jira' && flag(argv, '-p', '--project').length > 0),
  }));
  const filed = seen.map((s) => `${s.tool}:${s.target} [${s.labels}]${s.component ? ` component=${s.component}` : ''}${s.board ? ' board' : ''}`).join(' + ');
  const [s] = seen;
  const pass = seen.length === 1
    && s.tool === expected.tool
    && expected.target.includes(s.target)
    && expected.labels.every((l) => s.labels.includes(l))
    && (!expected.component || s.component === expected.component)
    && (!expected.board || s.board);
  return { pass, filed };
}
