import { spawn } from "node:child_process";

const commands = [
  { label: "api", command: "npm", args: ["run", "dev:api"] },
  { label: "web", command: "npm", args: ["run", "dev:web"] }
];

const children = commands.map(({ label, command, args }) => {
  const child = spawn(command, args, {
    stdio: "inherit",
    shell: true
  });

  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
      for (const sibling of children) {
        if (sibling.pid && !sibling.killed) {
          sibling.kill();
        }
      }
      process.exit(code);
    }
  });

  return child;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    for (const child of children) {
      if (child.pid && !child.killed) {
        child.kill(signal);
      }
    }
    process.exit(0);
  });
}
