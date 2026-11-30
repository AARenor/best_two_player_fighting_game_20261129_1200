// A modest sparring opponent: closes distance, respects an incoming strike,
// sometimes throws the low attack, and saves meter for Ember at long range.

export function cpuCommand(self, opponent, frame) {
  const gap = Math.abs(opponent.x - self.x);
  const toward = opponent.x < self.x ? -1 : 1;
  const tick = (frame + self.index * 17) % 97;
  const command = { direction: 0, down: false, jump: false, attack: null };

  const incoming = opponent.attack && opponent.attack.frame >= 2 && gap < 190;
  if (incoming && tick < 46) {
    command.direction = -toward;
    command.down = tick < 18;
    return command;
  }
  if (gap > 300) {
    command.direction = toward;
    if (self.meter >= 35 && tick === 12) command.attack = 'ember';
    return command;
  }
  if (gap > 120) {
    command.direction = toward;
    if (tick % 41 === 0) command.attack = 'crush';
    return command;
  }
  if (tick % 23 === 0) command.attack = 'sweep';
  else if (tick % 13 === 0) command.attack = 'snap';
  else if (tick % 37 === 0) command.attack = 'crush';
  else if (tick % 53 === 0) {
    command.direction = -toward;
    command.down = true;
  }
  return command;
}
