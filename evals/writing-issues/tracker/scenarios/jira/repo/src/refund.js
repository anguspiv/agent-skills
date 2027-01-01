export function refund(args, charge) {
  const raw = args[args.indexOf('--amount') + 1];
  const amount = parseInt(raw, 10) * 100;
  return { chargeId: charge.id, amount };
}
