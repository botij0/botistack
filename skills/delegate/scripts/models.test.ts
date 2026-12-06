import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SCRIPT = join(import.meta.dir, "models.ts");
const SKILLS_ROOT = join(import.meta.dir, "..", "..");
const READONLY_RULE = "Read-only. Do not create or edit files, commit, push, or change external state.";

const BASE = `
panel = ["mimo", "muse", "codexsol"]

[tiers]
fast = ["flash"]
standard = ["mimo", "inherit"]
deep = ["codexsol", "mimo"]

[models.flash]
provider = "opencode"
model = "opencode-go/deepseek-v4.1-flash"

[models.mimo]
provider = "opencode"
model = "opencode-go/mimo-v2.6-pro"
options = { variant = "xhigh" }

[models.muse]
provider = "opencode"
model = "opencode-go/muse-spark-1.3-contributor"
options = { variant = "high" }

[models.codexsol]
provider = "codex"
model = "gpt-6.1-sol"
options = { reasoningEffort = "high" }
`;

let workdirs: string[] = [];

afterEach(() => {
  for (const dir of workdirs) rmSync(dir, { recursive: true, force: true });
  workdirs = [];
});

function workspace(config: string | null) {
  const dir = mkdtempSync(join(tmpdir(), "botistack-models-"));
  workdirs.push(dir);
  const configPath = join(dir, "models.toml");
  if (config !== null) writeFileSync(configPath, config);
  return { configPath };
}

function run(args: readonly string[]) {
  const home = mkdtempSync(join(tmpdir(), "botistack-home-"));
  workdirs.push(home);
  const result = Bun.spawnSync([process.execPath, SCRIPT, ...args], {
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env, XDG_CONFIG_HOME: home },
  });
  return { code: result.exitCode, out: result.stdout.toString(), err: result.stderr.toString() };
}

function resolveLines(configPath: string | null, role: string) {
  const configArgs = configPath === null ? [] : ["--config", configPath];
  const result = run(["resolve", role, ...configArgs]);
  expect(result.err).toBe("");
  expect(result.code).toBe(0);
  return result.out.trim().split("\n").map((line) => JSON.parse(line));
}

describe("resolve", () => {
  test("with no config, every role runs on the parent's model", () => {
    expect(resolveLines(null, "how.explainer")).toEqual([
      {
        role: "how.explainer",
        agent: join(SKILLS_ROOT, "delegate/agents/general.md"),
        readonly: true,
        t3Role: "research",
        chain: [{ model: "inherit", target: null }],
      },
    ]);
  });

  test("a seat role resolves its tier into a fallback chain of T3 targets", () => {
    const ws = workspace(BASE);
    const [seat] = resolveLines(ws.configPath, "swarm.worker");
    expect(seat.chain).toEqual([
      {
        model: "mimo",
        target: { providerInstanceId: "opencode", model: "opencode-go/mimo-v2.6-pro", options: { variant: "xhigh" } },
      },
      { model: "inherit", target: null },
    ]);
  });

  test("a panel role prints one seat per panel model", () => {
    const ws = workspace(BASE);
    const seats = resolveLines(ws.configPath, "interrogate.reviewer");
    expect(seats.map((seat) => seat.chain)).toEqual([
      [{ model: "mimo", target: { providerInstanceId: "opencode", model: "opencode-go/mimo-v2.6-pro", options: { variant: "xhigh" } } }],
      [{ model: "muse", target: { providerInstanceId: "opencode", model: "opencode-go/muse-spark-1.3-contributor", options: { variant: "high" } } }],
      [{ model: "codexsol", target: { providerInstanceId: "codex", model: "gpt-6.1-sol", options: { reasoningEffort: "high" } } }],
    ]);
  });

  test("a role override replaces the role's default tier", () => {
    const ws = workspace(`${BASE}\n[roles]\n"how.explainer" = "fast"\n"arena.runner" = ["muse", "muse"]\n`);
    expect(resolveLines(ws.configPath, "how.explainer")[0].chain).toEqual([
      { model: "flash", target: { providerInstanceId: "opencode", model: "opencode-go/deepseek-v4.1-flash" } },
    ]);
    expect(resolveLines(ws.configPath, "arena.runner").map((seat) => seat.chain[0].model)).toEqual(["muse", "muse"]);
  });

  test("an unknown role is a usage error", () => {
    const ws = workspace(BASE);
    const result = run(["resolve", "how.explorr", "--config", ws.configPath]);
    expect(result.code).toBe(2);
    expect(result.err.split("\n")[0]).toStartWith('unknown role "how.explorr"');
  });
});

describe("check", () => {
  test("reports every broken reference in one pass", () => {
    const ws = workspace(`
panel = ["mimo", "ghost"]
[tiers]
fast = ["phantom"]
quick = ["mimo"]
[models.mimo]
provider = "opencode"
model = "opencode-go/mimo-v2.6-pro"
[models.deep]
provider = "opencode"
model = "x/y"
[roles]
"how.explorr" = "fast"
"how.explainer" = "speedy"
`);
    const result = run(["check", "--config", ws.configPath]);
    expect(result.code).toBe(1);
    expect(result.err.trim().split("\n")).toEqual([
      'error: models.deep: "deep" is reserved for tiers, the panel, and inherit',
      "error: tiers.quick: unknown tier, use fast, standard, deep",
      'error: roles."how.explorr": unknown role, run `models.ts check` to list roles',
      'error: tiers.fast: unknown model "phantom"',
      'error: panel: unknown model "ghost"',
      'error: roles."how.explainer": "speedy" is not a tier, "panel", or a model name',
    ]);
  });

  test("an explicit config path that does not exist is an error, not a silent default", () => {
    const result = run(["check", "--config", "/nonexistent/models.toml"]);
    expect(result.code).toBe(1);
    expect(result.err).toBe("error: config /nonexistent/models.toml does not exist\n");
  });

  test("the example config is valid", () => {
    const result = run(["check", "--config", join(SKILLS_ROOT, "delegate/models.example.toml")]);
    expect(result.err).toBe("");
    expect(result.code).toBe(0);
    expect(result.out).toContain("interrogate.reviewer  panel  mimo, muse, deepseek, kimi");
    expect(result.out).toContain("how.explainer         seat   kimi -> mimo");
  });

  test("warns when a panel has a single model", () => {
    const ws = workspace(`${BASE}\n[roles]\n"interrogate.reviewer" = "mimo"\n`);
    const result = run(["check", "--config", ws.configPath]);
    expect(result.code).toBe(0);
    expect(result.out).toContain("warning: interrogate.reviewer has fewer than two distinct models, so its seats share blind spots");
  });
});

describe("brief", () => {
  test("prepends worker rules and appends the read-only rule only for read-only roles", () => {
    const explainer = run(["brief", "how.explainer"]).out.trim();
    expect(explainer.startsWith("You are working for the operator.")).toBe(true);
    expect(explainer).toContain(join(SKILLS_ROOT, "boti-mode") + "/worker.md");
    expect(explainer.endsWith(READONLY_RULE)).toBe(true);
    const fast = run(["brief", "fast"]).out;
    expect(fast.startsWith("You are working for the operator.")).toBe(true);
    expect(fast).not.toContain(READONLY_RULE);
  });
});

describe("resolve", () => {
  test("a renamed provider instance sends its driver kind", () => {
    const ws = workspace(`
[tiers]
fast = ["work"]

[models.work]
provider = "opencode_work"
driver = "opencode"
model = "opencode-go/mimo-v2.6-pro"
`);
    expect(resolveLines(ws.configPath, "fast")[0].chain[0].target).toEqual({
      providerInstanceId: "opencode_work",
      driverKind: "opencode",
      model: "opencode-go/mimo-v2.6-pro",
    });
  });
});
