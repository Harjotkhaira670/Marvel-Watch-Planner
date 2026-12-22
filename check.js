import { totalMinutes } from './practice.js';

const tests = [
  [[120, 95], 215],
  [[], 0],
  [[53], 53],
  [[108, 137, 119], 364]
];

for (const [minutes, expected] of tests) {
  const result = totalMinutes(minutes);
  const label = 'totalMinutes(' + JSON.stringify(minutes) + ')';
  if (result !== expected) {
    console.log(label + ' returned ' + result + '. Expected ' + expected + '.');
    if (result === undefined) console.log('Hint: Does the function return a number after the loop?');
    process.exitCode = 1;
    break;
  }
  console.log('Passed', label);
}
if (!process.exitCode) console.log('All four passed! Refresh the planner to see your code in action.');
