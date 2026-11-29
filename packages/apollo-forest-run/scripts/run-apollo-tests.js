/* eslint-disable */
/**
 * This script runs compatibility test suite where Apollo own tests are executed using ForestRun vs InMemoryCache
 * (see ../compat folder for the test suite project)
 */
const path = require("path");
const spawn = require("child_process").spawn;

const isWindows = process.platform === "win32";
const npmCommand = isWindows ? "npm.cmd" : "npm";
const COMPAT_PATH = path.join(__dirname, "..", "compat");

async function main() {
  process.chdir(COMPAT_PATH);
  await runCommand(npmCommand, [`i`]);
  // TEMPORARY diagnostic (to be reverted): compact failure list (lage truncates long output of failed tasks)
  const fs = require("fs");
  const os = require("os");
  let failed = 0;
  for (let run = 1; run <= 3; run++) {
    const out = path.join(os.tmpdir(), `compat-${run}.json`);
    await runCommand(
      npmCommand,
      ["run", "test:ci", "--", "--silent", "--json", `--outputFile=${out}`],
      "ignore",
    ).catch(() => {});
    const result = JSON.parse(fs.readFileSync(out, "utf8"));
    const lines = [
      `DIAG run ${run}: ${result.numFailedTests} failed, ${result.numPassedTests} passed, ${result.numFailedTestSuites} failed suites`,
    ];
    for (const suite of result.testResults) {
      if (suite.status === "failed" && !suite.assertionResults.some((t) => t.status === "failed")) {
        lines.push(`DIAG suite error ${path.relative(COMPAT_PATH, suite.name)}: ${strip(suite.message).slice(0, 1500)}`);
      }
      for (const test of suite.assertionResults) {
        if (test.status === "failed") {
          failed++;
          lines.push(`DIAG FAIL ${path.relative(COMPAT_PATH, suite.name)} :: ${test.fullName}`);
          lines.push(strip(test.failureMessages.join("\n")).split("\n").slice(0, 14).map((l) => "DIAG   " + l).join("\n"));
        }
      }
    }
    fs.writeSync(1, lines.join("\n") + "\n");
  }
  if (failed) {
    throw 1;
  }
}

function strip(text) {
  return String(text).replace(/\u001b\[[0-9;]*m/g, "");
}

function runCommand(command, args, stdio = "inherit") {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio,
      env: process.env,
      shell: true,
    });

    child.on("close", (code) => {
      if (code !== 0) {
        reject(code);
      } else {
        resolve(0);
      }
    });
  });
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((code) => {
    process.exit(code);
  });
