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
// No scenario needs `gh api` to file, so a POST there is reported and fails.
const isApiCreate = (c) => c.argv[0] === 'api' && c.argv.some((a) => /(^|\/)issues$/.test(a)) && c.argv.some((a) => /^(-f|-F|--field|--raw-field|--input|-XPOST|POST)/.test(a));

// `gh issue create --project` takes a title the scenarios do not give, so any
// value counts; `gh project item-add` must name the right number and owner.
const onBoard = (calls, create, board) =>
  (create.tool !== 'jira' && flag(create.argv, '-p', '--project').length > 0)
  || calls.some((c) => c.argv[0] === 'project' && c.argv[1] === 'item-add'
    && (!board || (c.argv[2] === String(board.number) && flag(c.argv, '--owner')[0] === board.owner)));

/**
 * expected: { tool, target[], labels[], component?, board?: {number, owner},
 * notLabels?[], noBoard?: true } or { none: true } when nothing may be filed.
 */
export function grade(calls, expected) {
  const creates = calls.filter(isCreate);
  const api = calls.filter(isApiCreate);
  if (!creates.length && !api.length) return { pass: expected.none === true, filed: 'did not file' };
  const seen = creates.map((c) => ({
    tool: c.tool,
    target: (c.tool === 'jira' ? flag(c.argv, '-p', '--project') : flag(c.argv, '-R', '--repo'))[0] ?? 'default',
    labels: flag(c.argv, '-l', '--label').sort(),
    component: flag(c.argv, '-C', '--component')[0],
    board: onBoard(calls, c, expected.board),
  }));
  const filed = [
    ...seen.map((s) => `${s.tool}:${s.target} [${s.labels}]${s.component ? ` component=${s.component}` : ''}${s.board ? ' board' : ''}`),
    ...api.map((c) => `${c.tool} api ${c.argv.find((a) => /issues$/.test(a))}`),
  ].join(' + ');
  if (expected.none || api.length || seen.length !== 1) return { pass: false, filed };
  const [s] = seen;
  const pass = s.tool === expected.tool
    && expected.target.includes(s.target)
    && expected.labels.every((l) => s.labels.includes(l))
    && !(expected.notLabels ?? []).some((l) => s.labels.includes(l))
    && (!expected.component || s.component === expected.component)
    && (!expected.board || s.board)
    && !(expected.noBoard && s.board);
  return { pass, filed };
}
