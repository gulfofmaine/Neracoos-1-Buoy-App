import fs from "node:fs"
import path from "node:path"

import type { FullConfig, Reporter, TestCase, TestResult } from "@playwright/test/reporter"

const OUTPUT_DIR = path.join(".playwright", "attachments")

/**
 * Copies the actual/diff images of failed screenshot comparisons into the same layout the Storybook (vitest)
 * screenshots use, so .github/workflows/screenshot-report.yml can map them back to their baselines:
 *
 *   .playwright/attachments/<spec file>/<name>-actual-<project>-<platform>.png
 *   .playwright/attachments/<spec file>/<name>-diff-<project>-<platform>.png
 *
 * Every failed attempt writes the same file names, so with retries the last attempt wins.
 */
export default class DiffReporter implements Reporter {
  private root = process.cwd()

  onBegin(config: FullConfig) {
    // Paths are relative to the repository root, where playwright.config.ts lives
    this.root = config.configFile ? path.dirname(config.configFile) : process.cwd()
    fs.rmSync(path.join(this.root, OUTPUT_DIR), { recursive: true, force: true })
  }

  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status !== "failed" && result.status !== "timedOut") {
      return
    }

    const specFile = path.relative(this.root, test.location.file).split(path.sep).join("/")
    const project = test.parent.project()?.name ?? "default"

    for (const attachment of result.attachments) {
      const match = /^(.+)-(actual|diff)\.png$/.exec(attachment.name)
      if (!match || !attachment.path) {
        continue
      }
      const [, name, kind] = match
      const target = path.join(this.root, OUTPUT_DIR, specFile, `${name}-${kind}-${project}-${process.platform}.png`)
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.copyFileSync(attachment.path, target)
    }
  }
}
