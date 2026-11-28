// Starts the server and the web app together. Ctrl+C stops both.
import { spawn } from 'node:child_process'

const children = ['dev:api', 'dev:web'].map((script) =>
  // A shell is needed on Windows, where npm is a .cmd file.
  spawn(`npm run ${script}`, { stdio: 'inherit', shell: true }),
)

function stopAll() {
  for (const child of children) child.kill()
}

process.on('SIGINT', stopAll)
process.on('SIGTERM', stopAll)
for (const child of children) {
  child.on('exit', (code) => {
    if (code) {
      process.exitCode = code
      stopAll()
    }
  })
}
